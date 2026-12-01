export const metadata = {
  title: 'Amadeus Nevio',
  description: 'Amadeus Nevio',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
