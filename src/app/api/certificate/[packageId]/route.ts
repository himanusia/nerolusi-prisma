import { NextResponse } from 'next/server';
import { auth } from '~/server/auth';
import { db } from '~/server/db';
import { generateCertificate, getUtbkYear } from '~/lib/certificate-generator';
import { getSubtestResult, getTryoutSummary } from '~/lib/tryoutScore';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ packageId: string }> }
) {
  try {
    // Get the authenticated user
    const session = await auth();
    
    if (!session || !session.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const resolvedParams = await params;
    const { packageId } = resolvedParams;
    const userId = session.user.id;

    // Fetch package data with subtests and quiz sessions
    const packageData = await db.package.findUnique({
      where: { id: packageId },
      include: {
        subtests: {
          include: {
            quizSession: {
              where: { userId },
              // Urutan sama dengan halaman skor, supaya sesinya pasti sama.
              orderBy: { endTime: 'desc' },
              take: 1,
            },
          },
        },
      },
    });

    if (!packageData) {
      return NextResponse.json(
        { error: 'Package not found' },
        { status: 404 }
      );
    }

    // Check if the tryout has ended
    const isPackageEndDatePassed =
      packageData.TOend && new Date(packageData.TOend) < new Date();

    if (!isPackageEndDatePassed) {
      return NextResponse.json(
        { error: 'Certificate not available yet. Please wait until the tryout ends.' },
        { status: 403 }
      );
    }

    // Fetch user data
    const user = await db.user.findUnique({
      where: { id: userId },
      select: {
        name: true,
        birthDate: true,
        birthPlace: true,
        school: true,
      },
    });

    if (!user || !user.name || !user.birthDate || !user.birthPlace || !user.school) {
      return NextResponse.json(
        { error: 'User profile incomplete. Please update your profile with name, birth date, birth place, and school.' },
        { status: 400 }
      );
    }

    const testDate = packageData.TOend;

    const pdfBytes = await generateCertificate({
      name: user.name,
      birthDate: user.birthDate,
      birthPlace: user.birthPlace,
      school: user.school,
      testDate,
      testName: packageData.name,
      testYear: getUtbkYear(testDate),
      summary: getTryoutSummary(
        packageData.subtests.map((subtest) => subtest.quizSession[0]),
      ),
      scores: Object.fromEntries(
        packageData.subtests.map((subtest) => [
          subtest.type,
          getSubtestResult(subtest.quizSession[0]).score,
        ]),
      ),
    });

    // Return PDF as response
    return new NextResponse(Buffer.from(pdfBytes), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="Sertifikat_${user.name.replace(/\s+/g, '_')}_${packageData.name.replace(/\s+/g, '_')}.pdf"`,
      },
    });
  } catch (error) {
    console.error('Error generating certificate:', error);
    console.error('Error stack:', error instanceof Error ? error.stack : 'No stack trace');
    console.error('Error message:', error instanceof Error ? error.message : String(error));
    return NextResponse.json(
      { 
        error: 'Failed to generate certificate',
        details: error instanceof Error ? error.message : String(error)
      },
      { status: 500 }
    );
  }
}
