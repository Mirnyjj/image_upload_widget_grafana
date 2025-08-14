import { PanelPlugin } from '@grafana/data';
import { SimplePanel } from './components/SimplePanel';

export const plugin = new PanelPlugin<{ baseUrl: string; newFolder: string }>(SimplePanel).setPanelOptions(
  (builder) => {
    return builder
      .addTextInput({
        path: 'baseUrl',
        name: 'API URL',
        description: 'Базовый URL для работы с изображениями (http://192.168.63.204:1880/images)',
        defaultValue: '',
      })
      .addTextInput({
        path: 'newFolder',
        name: 'API FOLDER',
        description: 'Введите название новой новой папки для изображений',
        defaultValue: 'slider',
      });
  }
);
