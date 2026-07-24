import './globals.css';

export const metadata = {
  title: 'EduPath Task Processor',
  description: 'Task Processing Dashboard',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  )
}
