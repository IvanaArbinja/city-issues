import { Routes } from '@angular/router';

import { Home } from './public/home/home';

import { ReportIssue } from './public/report-issue/report-issue';

import { Login } from './public/login/login';

import { Dashboard } from './admin/dashboard/dashboard';

import { Issues } from './admin/issues/issues';

import { IssueDetails } from './admin/issue-details/issue-details';

import { Users } from './admin/users/users';

import {
  authGuard,
  adminGuard
} from './core/auth/auth.guard';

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
    path: 'login',
    component: Login
  },

  {
    path: 'admin/dashboard',
    component: Dashboard,
    canActivate: [authGuard]
  },

  {
    path: 'admin/issues',
    component: Issues,
    canActivate: [authGuard]
  },

  {
    path: 'admin/issues/:id',
    component: IssueDetails,
    canActivate: [authGuard]
  },

  {
    path: 'admin/users',
    component: Users,
    canActivate: [adminGuard]
  },

  {
    path: '**',
    redirectTo: ''
  }

];