'use client';

import { ChevronLeft, ChevronRight, Sun, Moon, Image, Menu, X } from 'lucide-react';
import { useJournalStore, formatJournalDate, getAdjacentDate, isDateToday, MOOD_EMOJIS, WEATHER_EMOJIS, type Mood, type Weather } from '@reflective/core';
import { useState } from 'react';

interface JournalHeaderProps {
  onMediaPanelToggle: () => void;
  isMediaPanelOpen: boolean;
}

export function JournalHeader({ onMediaPanelToggle, isMediaPanelOpen }: JournalHeaderProps) {
  const { currentDate, setCurrentDate, dailyMoods, dailyWeather, setDailyMood, setDailyWeather } = useJournalStore();
  const [showMoodPicker, setShowMoodPicker] = useState(false);
  const [showWeatherPicker, setShowWeatherPicker] = useState(false);
  
  const currentMood = dailyMoods[currentDate];
  const currentWeather = dailyWeather[currentDate];
  
  const goToPrevDay = () => setCurrentDate(getAdjacentDate(currentDate, 'prev'));
  const goToNextDay = () => setCurrentDate(getAdjacentDate(currentDate, 'next'));
  const goToToday = () => setCurrentDate(new Date().toISOString().split('T')[0]);
  
  return (
    <header className="sticky top-0 z-50 bg-paper-light/95 dark:bg-paper-dark/95 backdrop-blur-sm border-b border-journal-line-light dark:border-journal-line-dark">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Date Navigation */}
          <div className="flex items-center gap-2 sm:gap-4">
            <button 
              onClick={goToPrevDay}
              className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              aria-label="Previous day"
            >
              <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>
            
            <div className="text-center">
              <h1 className="text-lg sm:text-xl md:text-2xl font-semibold text-ink-light dark:text-ink-dark">
                {formatJournalDate(currentDate)}
              </h1>
              {!isDateToday(currentDate) && (
                <button 
                  onClick={goToToday}
                  className="text-xs sm:text-sm text-primary-600 hover:text-primary-700 dark:text-primary-400"
                >
                  Go to Today
                </button>
              )}
            </div>
            
            <button 
              onClick={goToNextDay}
              className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              aria-label="Next day"
            >
              <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>
          </div>
          
          {/* Mood & Weather + Actions */}
          <div className="flex items-center gap-2 sm:gap-4">
            {/* Mood Picker */}
            <div className="relative">
              <button
                onClick={() => setShowMoodPicker(!showMoodPicker)}
                className="mood-button text-2xl"
                aria-label="Select mood"
              >
                {currentMood ? MOOD_EMOJIS[currentMood] : '😊'}
              </button>
              
              {showMoodPicker && (
                <MoodPicker
                  selected={currentMood}
                  onSelect={(mood) => {
                    setDailyMood(currentDate, mood);
                    setShowMoodPicker(false);
                  }}
                  onClose={() => setShowMoodPicker(false)}
                />
              )}
            </div>
            
            {/* Weather Picker */}
            <div className="relative hidden sm:block">
              <button
                onClick={() => setShowWeatherPicker(!showWeatherPicker)}
                className="mood-button text-2xl"
                aria-label="Select weather"
              >
                {currentWeather ? WEATHER_EMOJIS[currentWeather] : '☀️'}
              </button>
              
              {showWeatherPicker && (
                <WeatherPicker
                  selected={currentWeather}
                  onSelect={(weather) => {
                    setDailyWeather(currentDate, weather);
                    setShowWeatherPicker(false);
                  }}
                  onClose={() => setShowWeatherPicker(false)}
                />
              )}
            </div>
            
            {/* Media Panel Toggle */}
            <button
              onClick={onMediaPanelToggle}
              className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              aria-label={isMediaPanelOpen ? 'Close media panel' : 'Open media panel'}
            >
              {isMediaPanelOpen ? (
                <X className="w-5 h-5 sm:w-6 sm:h-6" />
              ) : (
                <Image className="w-5 h-5 sm:w-6 sm:h-6" />
              )}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}

function MoodPicker({ 
  selected, 
  onSelect, 
  onClose 
}: { 
  selected?: Mood; 
  onSelect: (mood: Mood) => void;
  onClose: () => void;
}) {
  const moods = Object.entries(MOOD_EMOJIS) as [Mood, string][];
  
  return (
    <>
      <div className="fixed inset-0" onClick={onClose} />
      <div className="absolute right-0 top-full mt-2 bg-white dark:bg-gray-800 rounded-xl shadow-xl p-3 z-50 animate-fade-in">
        <div className="grid grid-cols-5 gap-2">
          {moods.map(([mood, emoji]) => (
            <button
              key={mood}
              onClick={() => onSelect(mood)}
              className={`p-2 rounded-lg text-2xl transition-all hover:scale-110 ${
                selected === mood ? 'bg-primary-100 dark:bg-primary-900/30 ring-2 ring-primary-500' : 'hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
              title={mood}
            >
              {emoji}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}

function WeatherPicker({ 
  selected, 
  onSelect,
  onClose 
}: { 
  selected?: Weather; 
  onSelect: (weather: Weather) => void;
  onClose: () => void;
}) {
  const weathers = Object.entries(WEATHER_EMOJIS) as [Weather, string][];
  
  return (
    <>
      <div className="fixed inset-0" onClick={onClose} />
      <div className="absolute right-0 top-full mt-2 bg-white dark:bg-gray-800 rounded-xl shadow-xl p-3 z-50 animate-fade-in">
        <div className="grid grid-cols-3 gap-2">
          {weathers.map(([weather, emoji]) => (
            <button
              key={weather}
              onClick={() => onSelect(weather)}
              className={`p-2 rounded-lg text-2xl transition-all hover:scale-110 ${
                selected === weather ? 'bg-primary-100 dark:bg-primary-900/30 ring-2 ring-primary-500' : 'hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
              title={weather}
            >
              {emoji}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
