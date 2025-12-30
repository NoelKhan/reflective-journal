import Link from 'next/link';
import { BookOpen, Video, FileText, Calendar } from 'lucide-react';

export default function HomePage() {
  return (
    <main className="min-h-screen flex flex-col">
      {/* Hero Section */}
      <section className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6 text-ink-light dark:text-ink-dark">
            📓 Reflective Journal
          </h1>
          <p className="text-xl md:text-2xl text-gray-600 dark:text-gray-400 mb-8 max-w-2xl mx-auto">
            Capture your thoughts, memories, and reflections through text, photos, audio, and video.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
            <Link
              href="/journal"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-primary-600 text-white rounded-xl font-semibold text-lg hover:bg-primary-700 transition-colors shadow-lg hover:shadow-xl"
            >
              <BookOpen className="w-5 h-5" />
              Start Journaling
            </Link>
            <Link
              href="/video"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-white dark:bg-gray-800 text-gray-800 dark:text-white rounded-xl font-semibold text-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors shadow-lg border border-gray-200 dark:border-gray-600"
            >
              <Video className="w-5 h-5" />
              Video Journal
            </Link>
          </div>
          
          {/* Feature Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
            <FeatureCard
              icon={<Calendar className="w-8 h-8 text-primary-600" />}
              title="Dated Pages"
              description="Ruled journal pages with 3 lines per hour from 5am to midnight. Write at your own pace."
            />
            <FeatureCard
              icon={<Video className="w-8 h-8 text-primary-600" />}
              title="Video Journals"
              description="Record personal video reflections and create your own visual diary."
            />
            <FeatureCard
              icon={<FileText className="w-8 h-8 text-primary-600" />}
              title="Reflective Blog"
              description="Transform your journal entries into thoughtful blog posts to share."
            />
          </div>
        </div>
      </section>
      
      {/* Footer */}
      <footer className="py-6 text-center text-gray-500 dark:text-gray-400 text-sm">
        <p>Made with ❤️ for your daily reflections</p>
      </footer>
    </main>
  );
}

function FeatureCard({ 
  icon, 
  title, 
  description 
}: { 
  icon: React.ReactNode; 
  title: string; 
  description: string;
}) {
  return (
    <div className="p-6 bg-white dark:bg-gray-800 rounded-xl shadow-md border border-gray-100 dark:border-gray-700">
      <div className="mb-4">{icon}</div>
      <h3 className="text-xl font-semibold mb-2 text-ink-light dark:text-ink-dark">{title}</h3>
      <p className="text-gray-600 dark:text-gray-400">{description}</p>
    </div>
  );
}
