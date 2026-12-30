"use client";

import React, { useMemo, useRef, useState } from "react";
import { AgGridReact } from "ag-grid-react";
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-alpine.css";
import { ColDef } from "ag-grid-community";
import { User } from "@prisma/client";
import { toast } from "sonner";
import { api } from "~/trpc/react";
import { Button } from "~/app/_components/ui/button";
import ActivityDialog from "./ActivityDialog";
import { downloadUsers } from "./exportUsers";

const FILTERS = ["Semua", "Sudah TO", "Belum TO"] as const;

export default function UserTable({ userData }: { userData: User[] }) {
  const updateRoleMutation = api.user.updateRole.useMutation();
  const updateClassMutation = api.user.updateClass.useMutation();
  const updateEnrolledUtbkMutation = api.user.updateEnrolledUtbk.useMutation();
  const updateEnrolledTkaMutation = api.user.updateEnrolledTka.useMutation();

  const { data: classes } = api.class.getAllClasses.useQuery();
  const [activityUser, setActivityUser] = useState<User | null>(null);

  const tryoutCounts = api.user.getTryoutCounts.useQuery().data;
  const exportMutation = api.user.exportActivities.useMutation();
  const grid = useRef<AgGridReact<User>>(null);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("Semua");
  const done = userData.filter((u) => tryoutCounts?.[u.id]).length;
  const totals = {
    Semua: userData.length,
    "Sudah TO": done,
    "Belum TO": userData.length - done,
  };
  const rows = useMemo(
    () =>
      filter === "Semua"
        ? userData
        : userData.filter(
            (u) => !!tryoutCounts?.[u.id] === (filter === "Sudah TO"),
          ),
    [userData, tryoutCounts, filter],
  );

  // Yang diekspor persis yang sedang tampil, termasuk saringan di kolom.
  const handleExport = async () => {
    const users: User[] = [];
    grid.current?.api.forEachNodeAfterFilterAndSort((node) => {
      if (node.data) users.push(node.data);
    });
    if (!users.length) return toast.error("Tidak ada user untuk diekspor.");
    try {
      const activities = await exportMutation.mutateAsync({
        userIds: users.map((u) => u.id),
      });
      await downloadUsers(users, activities, classes ?? []);
    } catch (error) {
      console.error("Failed to export users:", error);
      toast.error("Gagal mengekspor data.");
    }
  };

  const columnDefs: ColDef<User>[] = useMemo(
    () => [
      {
        field: "id",
        headerName: "ID",
        sortable: true,
        filter: "agTextColumnFilter",
      },
      {
        field: "name",
        headerName: "Name",
        sortable: true,
        filter: "agTextColumnFilter",
      },
      {
        field: "email",
        headerName: "Email",
        sortable: true,
        filter: "agTextColumnFilter",
      },
      {
        field: "role",
        headerName: "Role",
        sortable: true,
        filter: true,
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: ["user", "teacher", "admin"],
        },
      },
      {
        field: "classid",
        headerName: "Class",
        filter: "agTextColumnFilter",
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: [null, ...(classes?.map((classItem) => classItem.id) || [])],
        },
        valueFormatter: (params) => {
          if (!params.value) return "No Class";
          const classItem = classes?.find((c) => c.id === params.value);
          return classItem ? classItem.name : "";
        },
      },
      {
        field: "enrolledUtbk",
        headerName: "Enrolled UTBK",
        sortable: true,
        filter: true,
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: [true, false],
        },
        valueFormatter: (params) => (params.value ? "Yes" : "No"),
      },
      {
        field: "enrolledTka",
        headerName: "Enrolled TKA",
        sortable: true,
        filter: true,
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: [true, false],
        },
        valueFormatter: (params) => (params.value ? "Yes" : "No"),
      },
      {
        field: "createdAt",
        headerName: "Created At",
        sortable: true,
        filter: true,
        valueFormatter: (params) => new Date(params.value).toLocaleString(),
      },
      {
        headerName: "Jumlah TO",
        colId: "tryoutCount",
        sortable: true,
        filter: "agNumberColumnFilter",
        width: 130,
        valueGetter: (params) =>
          tryoutCounts?.[params.data?.id ?? ""] ?? 0,
      },
      {
        headerName: "Aktivitas",
        pinned: "right",
        width: 120,
        cellRenderer: (params: { data: User }) => (
          <Button
            variant="outline"
            size="sm"
            className="h-8"
            onClick={() => setActivityUser(params.data)}
          >
            Detail
          </Button>
        ),
      },
    ],
    [classes, tryoutCounts],
  );

  const onCellValueChanged = async (event: any) => {
    const updatedData = event.data;

    if (event.colDef.field === "role") {
      try {
        await updateRoleMutation.mutateAsync({
          id: updatedData.id,
          role: updatedData.role,
        });
        toast.success("Role updated successfully!");
      } catch (error) {
        console.error("Failed to update role:", error);
        toast.error("Failed to update role.");
        event.node.setDataValue("role", event.oldValue);
      }
    }

    if (event.colDef.field === "classid") {
      try {
        const classId = updatedData.classid
          ? Number(updatedData.classid)
          : null;
        await updateClassMutation.mutateAsync({
          userId: updatedData.id,
          classId,
        });

        toast.success("Class updated successfully!");
      } catch (error) {
        console.error("Failed to update class:", error);
        toast.error("Failed to update class.");
        event.node.setDataValue("classId", event.oldValue);
      }
    }

    if (event.colDef.field === "enrolledUtbk") {
      try {
        const { coins } = await updateEnrolledUtbkMutation.mutateAsync({
          userId: updatedData.id,
          enrolledUtbk: updatedData.enrolledUtbk,
        });
        toast.success(
          coins
            ? `UTBK enrollment updated, +${coins} koin`
            : "UTBK enrollment updated successfully!",
        );
      } catch (error) {
        console.error("Failed to update UTBK enrollment:", error);
        toast.error("Failed to update UTBK enrollment.");
        event.node.setDataValue("enrolledUtbk", event.oldValue);
      }
    }

    if (event.colDef.field === "enrolledTka") {
      try {
        const { coins } = await updateEnrolledTkaMutation.mutateAsync({
          userId: updatedData.id,
          enrolledTka: updatedData.enrolledTka,
        });
        toast.success(
          coins
            ? `TKA enrollment updated, +${coins} koin`
            : "TKA enrollment updated successfully!",
        );
      } catch (error) {
        console.error("Failed to update TKA enrollment:", error);
        toast.error("Failed to update TKA enrollment.");
        event.node.setDataValue("enrolledTka", event.oldValue);
      }
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        {FILTERS.map((item) => (
          <Button
            key={item}
            size="sm"
            variant={filter === item ? "default" : "outline"}
            aria-pressed={filter === item}
            disabled={!tryoutCounts && item !== "Semua"}
            onClick={() => setFilter(item)}
          >
            {item}
            {tryoutCounts && ` (${totals[item]})`}
          </Button>
        ))}
        <Button
          size="sm"
          variant="outline"
          className="ml-auto"
          disabled={exportMutation.isPending}
          onClick={handleExport}
        >
          {exportMutation.isPending ? "Menyiapkan..." : "Ekspor Excel"}
        </Button>
      </div>
      <div className="ag-theme-alpine h-[75vh] w-full">
      <AgGridReact
        ref={grid}
        rowData={rows}
        columnDefs={columnDefs}
        pagination={true}
        paginationPageSize={15}
        onCellValueChanged={onCellValueChanged}
      />
      </div>
      <ActivityDialog
        user={activityUser}
        onClose={() => setActivityUser(null)}
      />
    </div>
  );
}
