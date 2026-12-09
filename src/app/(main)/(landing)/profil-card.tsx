import { Avatar, AvatarImage, AvatarFallback } from "~/app/_components/ui/avatar";
interface ProfilCardProps {
  user: {
    image: string;
    name: string;
  };
  children?: React.ReactNode;
}

export default function ProfilCard({ user, children }: ProfilCardProps) {
  return (
    <div className="flex items-center gap-4">
      <Avatar className="flex size-14 shrink-0 items-center justify-center">
        <AvatarImage src={user.image} />
        <AvatarFallback>{user.name?.charAt(0)}</AvatarFallback>
      </Avatar>
      <div className="min-w-0">
        <h1 className="text-xl font-extrabold leading-tight sm:text-[26px]">
          Halo, {user.name}
        </h1>
        {children}
      </div>
    </div>
  );
}
