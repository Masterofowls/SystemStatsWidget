import { registerRootComponent } from 'expo';
import { registerWidgetTaskHandler } from 'react-native-android-widget';

import App from './App';
import { widgetTaskHandler } from './widgets/widget-task-handler';

// Register widget task handler BEFORE registerRootComponent
registerWidgetTaskHandler(widgetTaskHandler);

registerRootComponent(App);
