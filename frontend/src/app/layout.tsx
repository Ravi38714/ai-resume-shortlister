import './global.css'

export const metadata = {
  title: 'AI Resume Shortlister',
  description: 'Upload resumes and shortlist based on job description',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-100 text-gray-800">
        {children}
      </body>
    </html>
  )
}
