import { Component, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { newInstance, BrowserJsPlumbInstance } from '@jsplumb/browser-ui';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css'],
})
export class AppComponent implements AfterViewInit {
  jsPlumb!: BrowserJsPlumbInstance;

  flowchart = [
    {
      name: 'Start',
      description: 'Begin the request',
      connectsTo: [{ name: 'Validate', direction: 'right' }],
    },
    {
      name: 'Validate',
      description: 'Check inputs and permissions',
      connectsTo: [
        { name: 'Process', direction: 'right' },
        { name: 'Error', direction: 'bottom' },
      ],
    },
    {
      name: 'Process',
      description: 'Execute business logic',
      connectsTo: [
        { name: 'Store', direction: 'right' },
        { name: 'Validate', direction: 'left' },
      ],
    },
    {
      name: 'Store',
      description: 'Save processed data',
      connectsTo: [{ name: 'Respond', direction: 'right' }],
    },
    {
      name: 'Error',
      description: 'Handle errors and failures',
      connectsTo: [{ name: 'Respond', direction: 'top' }],
    },
    {
      name: 'Respond',
      description: 'Send final response',
      connectsTo: [],
    },
  ];

  nodes: any[] = [];

  // layout config
  baseX = 120;
  baseY = 220;
  gapX = 240;
  gapY = 150;

  ngAfterViewInit(): void {
    this.buildLayout();

    // wait till DOM renders
    setTimeout(() => {
      this.initJsPlumb();
      this.drawConnections();
    });
  }

  // DIRECTION-BASED AUTO LAYOUT
  buildLayout() {
    const posMap: Record<string, { x: number; y: number }> = {};
    const dirMap: any = {
      right: { x: 1, y: 0 },
      left: { x: -1, y: 0 },
      bottom: { x: 0, y: 1 },
      top: { x: 0, y: -1 },
    };

    // pick first node as root
    posMap[this.flowchart[0].name] = { x: 0, y: 0 };

    let updated = true;
    while (updated) {
      updated = false;
      this.flowchart.forEach((n) => {
        n.connectsTo.forEach((c: any) => {
          if (posMap[n.name] && !posMap[c.name]) {
            posMap[c.name] = {
              x: posMap[n.name].x + dirMap[c.direction].x,
              y: posMap[n.name].y + dirMap[c.direction].y,
            };
            updated = true;
          }
        });
      });
    }

    this.nodes = this.flowchart.map((n) => ({
      id: n.name,
      label: n.name,
      description: n.description,
      x: this.baseX + posMap[n.name].x * this.gapX,
      y: this.baseY + posMap[n.name].y * this.gapY,
    }));
  }

  initJsPlumb() {
    this.jsPlumb = newInstance({
      container: document.getElementById('canvas')!,
      connector: {
        type: 'Flowchart',
        options: { stub: 30, cornerRadius: 8 },
      },
      paintStyle: { stroke: '#000', strokeWidth: 2 },
    });

    this.nodes.forEach((n) => {
      this.jsPlumb.manage(document.getElementById(n.id)!);
    });
  }

  drawConnections() {
    this.flowchart.forEach((n) => {
      const source = document.getElementById(n.name);
      if (!source) return;

      n.connectsTo.forEach((c: any) => {
        const target = document.getElementById(c.name);
        if (!target) return;

        if (this.jsPlumb.getConnections({ source, target }).length) return;

        this.jsPlumb.connect({
          source,
          target,
          anchors: ['Continuous', 'Continuous'],
          overlays: [
            {
              type: 'Arrow',
              options: { location: 1, width: 12, length: 12 },
            },
          ],
        });
      });
    });
  }
}
