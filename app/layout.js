import './globals.css'
import { Toaster } from '@/components/ui/sonner'

export const metadata = {
  title: 'Resume2Portfolio - Convert Your Resume to a Portfolio Website',
  description: 'Upload your resume and instantly generate a beautiful, professional portfolio website ready for GitHub Pages.',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <script dangerouslySetInnerHTML={{__html:'window.addEventListener("error",function(e){if(e.error instanceof DOMException&&e.error.name==="DataCloneError"&&e.message&&e.message.includes("PerformanceServerTiming")){e.stopImmediatePropagation();e.preventDefault()}},true);'}} />
      </head>
      <body className="min-h-screen bg-background antialiased">
        {children}
        <Toaster />
      </body>
    </html>
  )
}
