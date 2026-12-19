import { Header } from './components/Header';
import { StatsCard } from './components/StatsCard';
import { DayView } from './components/DayView';
import { Footer } from './components/Footer';
import { SeasonLayer } from './season/SeasonLayer';
import { SeasonDecorDefs } from './season/SeasonDecorDefs';
import { useRoadmap } from './hooks/useRoadmap';
import { initializeSeasonSystem } from './season/seasons';
import { useEffect } from 'react';

function App() {
  useEffect(() => {
    const cleanup = initializeSeasonSystem();
    return cleanup;
  }, []);

  const {
    data,
    currentDay,
    selectedDay,
    setSelectedDay,
    toggleTask,
    resetProgress,
    restoreData,
    setStartDate,
    goToToday,
    isTaskDone,
    getStreak,
    getTotalCompletedDays,
    candles,
    getDayStatus
  } = useRoadmap();

  const handlePrevDay = () => {
    if (selectedDay > 1) {
      setSelectedDay(selectedDay - 1);
    }
  };

  const handleNextDay = () => {
    if (selectedDay < 90) {
      setSelectedDay(selectedDay + 1);
    }
  };

  const totalCompletedDays = getTotalCompletedDays();
  const streak = getStreak();
  const totalPercentage = (totalCompletedDays / 90) * 100;

  return (
    <div className="min-h-screen w-full">
      <SeasonLayer />
      <SeasonDecorDefs />
      <main className="relative z-10 w-full max-w-[1280px] mx-auto px-12 pb-24 pt-8">
        <Header />
        
        <StatsCard
          currentDay={currentDay}
          completedDays={totalCompletedDays}
          streak={streak}
          totalPercentage={totalPercentage}
          startDate={data.start}
          data={data}
          onStartDateChange={setStartDate}
          onRestore={restoreData}
          onReset={resetProgress}
          candles={candles}
        />

        <DayView
          selectedDay={selectedDay}
          currentDay={currentDay}
          startDate={data.start}
          onPrevDay={handlePrevDay}
          onNextDay={handleNextDay}
          setSelectedDay={setSelectedDay}
          isTaskDone={(taskIndex) => isTaskDone(selectedDay, taskIndex)}
          onToggleTask={(taskIndex) => toggleTask(selectedDay, taskIndex)}
          getDayStatus={getDayStatus}
          goToToday={goToToday}
        />

        <Footer />
      </main>
    </div>
  );
}

export default App;
