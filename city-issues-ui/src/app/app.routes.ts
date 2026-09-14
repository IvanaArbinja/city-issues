import { Routes } from '@angular/router';

import { Home } from './public/home/home';
import { ReportIssue } from './public/report-issue/report-issue';

import { Dashboard } from './admin/dashboard/dashboard';
import { Issues } from './admin/issues/issues';
import { IssueDetails } from './admin/issue-details/issue-details';
import { Users } from './admin/users/users';

export const routes: Routes = [
  {
    path: '',
    component: Home
  },
  {
    path: 'prijavi-kvar',
    component: ReportIssue
  },
  {
    path: 'admin/dashboard',
    component: Dashboard
  },
  {
    path: 'admin/issues',
    component: Issues
  },
  {
    path: 'admin/issues/:id',
    component: IssueDetails
  },
  {
    path: 'admin/users',
    component: Users
  },
  {
    path: '**',
    redirectTo: ''
  }
];