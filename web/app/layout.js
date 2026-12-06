export const metadata = {
  title: "Ringkas Pengumuman — Pertemuan 13",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body style={{ fontFamily: "system-ui, sans-serif", margin: 0, background: "#f4f6f9" }}>
        {children}
      </body>
    </html>
  );
}
