'use client';

import { useCallback, useMemo } from 'react';
import { JournalLine } from './JournalLine';
import { 
  generateTimeSlots, 
  useJournalStore, 
  getHourLabel,
  type JournalEntry 
} from '@reflective/core';

interface JournalPageProps {
  date: string;
}

export function JournalPage({ date }: JournalPageProps) {
  const { entries, selectedTimeSlot, selectTimeSlot, clearTimeSlotSelection } = useJournalStore();
  
  // Get entries for this date
  const dateEntries = entries[date] || [];
  
  // Generate all time slots
  const timeSlots = useMemo(() => generateTimeSlots(), []);
  
  // Group entries by time slot
  const entriesBySlot = useMemo(() => {
    const map = new Map<string, JournalEntry>();
    dateEntries.forEach(entry => {
      const key = `${entry.timeSlot.hour}-${entry.timeSlot.line}`;
      map.set(key, entry);
    });
    return map;
  }, [dateEntries]);
  
  const handleLineClick = useCallback((hour: number, line: 1 | 2 | 3) => {
    if (selectedTimeSlot?.hour === hour && selectedTimeSlot?.line === line) {
      clearTimeSlotSelection();
    } else {
      selectTimeSlot(hour, line);
    }
  }, [selectedTimeSlot, selectTimeSlot, clearTimeSlotSelection]);
  
  return (
    <div className="min-h-full py-6 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Journal page container */}
        <div className="relative bg-paper-light dark:bg-paper-dark rounded-lg shadow-lg overflow-hidden border border-gray-200 dark:border-gray-700">
          {/* Left margin line */}
          <div className="journal-margin" />
          
          {/* Content area */}
          <div className="pl-[56px] sm:pl-[64px] pr-4 py-4">
            {/* Page header */}
            <div className="mb-4 pb-4 border-b-2 border-dashed border-journal-line-light dark:border-journal-line-dark">
              <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">
                Daily Reflections
              </p>
            </div>
            
            {/* Time slots with ruled lines */}
            <div className="space-y-0">
              {timeSlots.map((slot, index) => {
                const key = `${slot.hour}-${slot.line}`;
                const entry = entriesBySlot.get(key);
                const isSelected = selectedTimeSlot?.hour === slot.hour && selectedTimeSlot?.line === slot.line;
                const isHourStart = slot.line === 1;
                
                return (
                  <div key={key} className="relative">
                    {/* Hour label */}
                    {isHourStart && (
                      <div className="absolute -left-[52px] sm:-left-[60px] top-0 w-12 sm:w-14 text-right pr-2">
                        <span className="text-[10px] sm:text-xs text-gray-400 dark:text-gray-500 font-medium whitespace-nowrap">
                          {getHourLabel(slot.hour)}
                        </span>
                      </div>
                    )}
                    
                    <JournalLine
                      date={date}
                      hour={slot.hour}
                      line={slot.line}
                      entry={entry}
                      isSelected={isSelected}
                      onClick={() => handleLineClick(slot.hour, slot.line)}
                    />
                  </div>
                );
              })}
            </div>
            
            {/* End of day reflection area */}
            <div className="mt-8 pt-4 border-t-2 border-dashed border-journal-line-light dark:border-journal-line-dark">
              <DailyReflection date={date} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function DailyReflection({ date }: { date: string }) {
  const { dailyReflections, setDailyReflection } = useJournalStore();
  const reflection = dailyReflections[date] || '';
  
  return (
    <div className="space-y-2">
      <label className="text-sm text-gray-500 dark:text-gray-400 font-medium">
        End of Day Reflection
      </label>
      <textarea
        value={reflection}
        onChange={(e) => setDailyReflection(date, e.target.value)}
        placeholder="What did you learn today? What are you grateful for?"
        className="w-full min-h-[120px] p-4 bg-white/50 dark:bg-gray-800/50 rounded-lg border border-journal-line-light dark:border-journal-line-dark resize-y font-handwritten text-lg leading-relaxed focus:outline-none focus:ring-2 focus:ring-primary-500"
      />
    </div>
  );
}
