import '../css/app.css';

import { createInertiaApp } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { Component } from 'react';
import { createRoot } from 'react-dom/client';

class AppErrorBoundary extends Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, errorMessage: '' };
    }
    static getDerivedStateFromError(error) {
        return { hasError: true, errorMessage: error?.message || String(error) };
    }
    componentDidCatch(error, info) {
        console.error('AppErrorBoundary caught error:', error, info);
    }
    render() {
        if (this.state.hasError) {
            return (
                <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 p-6 text-center dark:bg-[#070D1E]">
                    <div className="max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-lg dark:border-slate-800 dark:bg-slate-900">
                        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Terjadi Gangguan Tampilan</h2>
                        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Halaman gagal dimuat dengan sempurna. Silakan muat ulang.</p>
                        {this.state.errorMessage && (
                            <p className="mt-3 rounded-xl bg-rose-50 p-2.5 text-left font-mono text-xs text-rose-700 break-words dark:bg-rose-950/40 dark:text-rose-300">
                                {this.state.errorMessage}
                            </p>
                        )}
                        <button
                            onClick={() => window.location.reload()}
                            className="mt-5 w-full rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                        >
                            Muat Ulang Halaman
                        </button>
                    </div>
                </div>
            );
        }
        return this.props.children;
    }
}

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

createInertiaApp({
    title: (title) => `${title} - ${appName}`,
    resolve: (name) =>
        resolvePageComponent(
            `./Pages/${name}.jsx`,
            import.meta.glob('./Pages/**/*.jsx'),
        ),
    setup({ el, App, props }) {
        const root = createRoot(el);

        root.render(
            <AppErrorBoundary>
                <App {...props} />
            </AppErrorBoundary>
        );
    },
    progress: {
        color: '#6347EB',
        showSpinner: false,
        delay: 150,
    },
});
