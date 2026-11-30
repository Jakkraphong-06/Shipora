
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Navbar } from '../../shared/components/navbar/navbar';
import { TrackingSearch } from './components/tracking-search/tracking-search';
import { Services } from './components/services/services';

@Component({
  selector: 'app-home',
  imports: [
    Navbar,
    RouterLink,
    TrackingSearch,
    Services,
  ],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {}
