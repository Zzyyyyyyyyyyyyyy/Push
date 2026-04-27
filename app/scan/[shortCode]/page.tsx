import ScanClient from "./ScanClient";
import "./scan.css";

type ScanLandingPageProps = {
  params: Promise<{ shortCode: string }>;
};

export default async function ScanLandingPage({ params }: ScanLandingPageProps) {
  const { shortCode } = await params;

  return <ScanClient shortCode={shortCode} />;
}
