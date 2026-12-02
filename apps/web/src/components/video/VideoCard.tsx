import React from 'react';

export function VideoCard({ id, title, videoUrl, thumbnailUrl, duration, createdAt }: any) {
  return (
    <div className="rounded-xl overflow-hidden shadow bg-white dark:bg-gray-800 flex flex-col">
      <div className="aspect-video bg-black flex items-center justify-center">
        {thumbnailUrl ? (
          // A stored thumbnail URL, which next/image can't optimise without a configured host.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={thumbnailUrl} alt={title} className="w-full h-full object-cover" />
        ) : (
          <video src={videoUrl} controls className="w-full h-full object-cover" />
        )}
      </div>
      <div className="p-4 flex-1 flex flex-col">
        <h3 className="font-semibold text-lg mb-1">{title}</h3>
        <div className="text-xs text-gray-500 dark:text-gray-400 mb-2">
          {duration ? `${Math.floor(duration / 60)}:${(duration % 60).toString().padStart(2, '0')}` : ''} •{' '}
          {new Date(createdAt).toLocaleDateString()}
        </div>
      </div>
    </div>
  );
}
