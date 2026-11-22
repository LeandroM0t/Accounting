import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  imports: [RouterOutlet],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  private readonly savedLanguage = localStorage.getItem('finora.language');
  protected language =
    this.savedLanguage === 'en' || this.savedLanguage === 'fr' || this.savedLanguage === 'zh-CN'
      ? this.savedLanguage
      : 'pt-AO';
  protected theme = localStorage.getItem('finora.theme') === 'dark' ? 'dark' : 'light';

  protected get title(): string {
    return this.copy.title;
  }

  protected get copy(): {
    title: string;
    eyebrow: string;
    description: string;
    status: string;
    lightTheme: string;
    darkTheme: string;
    language: string;
  } {
    const translations = {
      'pt-AO': {
        title: 'Finora',
        eyebrow: 'Plataforma de faturação',
        description:
          'O frontend Angular da Finora está pronto para evoluir. O painel actual continua disponível enquanto as funcionalidades são migradas.',
        status: 'Base Angular instalada',
        lightTheme: 'Tema claro',
        darkTheme: 'Tema escuro',
        language: 'Idioma',
      },
      en: {
        title: 'Finora',
        eyebrow: 'Invoicing platform',
        description:
          'Finora’s Angular frontend is ready to grow. The current dashboard remains available while features are migrated.',
        status: 'Angular foundation installed',
        lightTheme: 'Light theme',
        darkTheme: 'Dark theme',
        language: 'Language',
      },
      fr: {
        title: 'Finora',
        eyebrow: 'Plateforme de facturation',
        description:
          'Le frontend Angular de Finora est prêt à évoluer. Le tableau de bord actuel reste disponible pendant la migration des fonctionnalités.',
        status: 'Base Angular installée',
        lightTheme: 'Thème clair',
        darkTheme: 'Thème sombre',
        language: 'Langue',
      },
      'zh-CN': {
        title: 'Finora',
        eyebrow: '开票平台',
        description: 'Finora 的 Angular 前端已准备就绪。在功能迁移期间，当前仪表板仍可使用。',
        status: 'Angular 基础已安装',
        lightTheme: '浅色主题',
        darkTheme: '深色主题',
        language: '语言',
      },
    } as const;
    return translations[this.language as keyof typeof translations] ?? translations['pt-AO'];
  }

  protected toggleTheme(): void {
    this.theme = this.theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('finora.theme', this.theme);
    document.documentElement.dataset['theme'] = this.theme;
  }

  protected changeLanguage(event: Event): void {
    const target = event.target;
    if (!(target instanceof HTMLSelectElement)) return;
    if (target.value !== 'pt-AO' && target.value !== 'en' && target.value !== 'fr' && target.value !== 'zh-CN') return;
    this.language = target.value;
    localStorage.setItem('finora.language', this.language);
    document.documentElement.lang = this.language;
  }

  constructor() {
    document.documentElement.dataset['theme'] = this.theme;
    document.documentElement.lang = this.language;
  }
}
