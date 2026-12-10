import React from 'react';
import type { DesktopAppId } from '../../config/desktopApps';
import { DashboardPage } from '../../modules/dashboard/DashboardPage';
import { TasksPage } from '../../modules/tasks/TasksPage';
import { ProjectsPage } from '../../modules/projects/ProjectsPage';
import { GoalsPage } from '../../modules/goals/GoalsPage';
import { CalendarPage } from '../../modules/calendar/CalendarPage';
import { NotesPage } from '../../modules/notes/NotesPage';
import { KnowledgePage } from '../../modules/knowledge/KnowledgePage';
import { HabitsPage } from '../../modules/habits/HabitsPage';
import { BookmarksPage } from '../../modules/bookmarks/BookmarksPage';
import { FileManagerPage } from '../../modules/files/FileManagerPage';
import { FinanceOverviewPage } from '../../modules/finance/FinanceOverviewPage';
import { ExpensesPage, IncomePage } from '../../modules/finance/IncomeExpensesPages';
import { MoneyDistributionPage } from '../../modules/finance/MoneyDistributionPage';
import { SavingsPage } from '../../modules/finance/SavingsPage';
import { OpportunitiesPage } from '../../modules/career/OpportunitiesPage';
import { SkillsPage } from '../../modules/career/SkillsPage';
import { BusinessIdeasPage } from '../../modules/career/BusinessIdeasPage';
import {
  ArchivePage,
  NotificationsPage,
  SettingsPage,
  TrashPage,
} from '../../modules/system/SystemPages';

export const AppContentRenderer = React.memo(function AppContentRenderer({
  appId,
}: {
  appId: DesktopAppId;
}) {
  switch (appId) {
    case 'dashboard':
      return <DashboardPage />;
    case 'tasks':
      return <TasksPage />;
    case 'projects':
      return <ProjectsPage />;
    case 'goals':
      return <GoalsPage />;
    case 'calendar':
      return <CalendarPage />;
    case 'notes':
      return <NotesPage />;
    case 'knowledge':
      return <KnowledgePage />;
    case 'habits':
      return <HabitsPage />;
    case 'bookmarks':
      return <BookmarksPage />;
    case 'files':
      return <FileManagerPage />;
    case 'finance':
      return <FinanceOverviewPage />;
    case 'income':
      return <IncomePage />;
    case 'expenses':
      return <ExpensesPage />;
    case 'distribution':
      return <MoneyDistributionPage />;
    case 'savings':
      return <SavingsPage />;
    case 'opportunities':
      return <OpportunitiesPage />;
    case 'career':
      return <SkillsPage />;
    case 'ideas':
      return <BusinessIdeasPage />;
    case 'notifications':
      return <NotificationsPage />;
    case 'archive':
      return <ArchivePage />;
    case 'trash':
      return <TrashPage />;
    case 'settings':
      return <SettingsPage />;
    default:
      return <DashboardPage />;
  }
});
