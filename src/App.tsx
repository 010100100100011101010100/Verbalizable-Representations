import React, { useState } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { TooltipProvider } from './context/TooltipContext';
import { PlaygroundProvider, usePlayground } from './context/PlaygroundContext';
import { Header, MainTab } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { Footer } from './components/layout/Footer';
import { SectionKey } from './types/textbook';
import { TextbookContainer } from './components/textbook/TextbookContainer';
import { TooltipSpecsVisualizer } from './components/tooltip/TooltipSpecsVisualizer';
import { PlaygroundLayout } from './components/playground/PlaygroundLayout';
import { ActiveWidgetTab } from './types/playground';

const AppContent: React.FC = () => {
  const [activeTab, setActiveTab] = useState<MainTab>('textbook');
  const [activeSection, setActiveSection] = useState<SectionKey>('intro');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState<boolean>(false);

  const { setActiveWidget } = usePlayground();

  const handleOpenWidget = (widgetId: string) => {
    setActiveTab('playground');
    setActiveWidget(widgetId as ActiveWidgetTab);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onToggleMobileSidebar={() => setMobileSidebarOpen(!mobileSidebarOpen)}
      />

      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        {/* Sidebar visible in Textbook view */}
        {activeTab === 'textbook' && (
          <Sidebar
            activeSection={activeSection}
            onSelectSection={setActiveSection}
            onOpenWidget={handleOpenWidget}
            isOpenMobile={mobileSidebarOpen}
            onCloseMobile={() => setMobileSidebarOpen(false)}
          />
        )}

        {/* Main Content Area */}
        <main className="flex-1 p-6 md:p-8 min-w-0 overflow-y-auto">
          {activeTab === 'textbook' && (
            <TextbookContainer
              activeSection={activeSection}
              onSelectSection={setActiveSection}
              onOpenWidget={handleOpenWidget}
            />
          )}

          {activeTab === 'playground' && (
            <PlaygroundLayout />
          )}

          {activeTab === 'specs' && (
            <TooltipSpecsVisualizer />
          )}
        </main>
      </div>

      <Footer />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <TooltipProvider>
        <PlaygroundProvider>
          <AppContent />
        </PlaygroundProvider>
      </TooltipProvider>
    </ThemeProvider>
  );
};

export default App;
