import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-legal-page',
  templateUrl: './legal-page.component.html',
  styleUrls: ['./legal-page.component.scss']
})
export class LegalPageComponent {
  readonly type: 'privacy' | 'terms';

  constructor(route: ActivatedRoute) {
    this.type = route.snapshot.data['type'] === 'terms' ? 'terms' : 'privacy';
  }
}
