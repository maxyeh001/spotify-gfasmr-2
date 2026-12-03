export const metadata = {
  title: "Girlfriend ASMR",
  description: "Listen to your favorite ASMRtists!",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
