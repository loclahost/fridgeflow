import { createApp } from 'vue';
import './style.scss';
import App from './App.vue';
import { router } from './router/router';
import { createPinia } from 'pinia';
import { useStateStore } from './store/state-store';

const pinia = createPinia();

const app = createApp(App);
app.use(pinia);

await useStateStore().refreshLogin();

app.use(router);
app.mount('#app');
