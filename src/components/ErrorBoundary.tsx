import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error instanceof Error ? error.message : 'خطای غیرمنتظره رخ داد.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('ErrorBoundary caught:', error, info);
  }

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div
          dir="rtl"
          className="flex h-[100dvh] w-screen items-center justify-center bg-[#121814] p-6 text-stone-100"
        >
          <div className="max-w-md rounded-2xl border border-red-500/40 bg-[#17211c] p-6 shadow-2xl">
            <h1 className="text-lg font-extrabold text-red-400">
              بازیابی رابط کاربری لازم است
            </h1>
            <p className="mt-2 text-sm text-stone-300">
              یک خطای غیرمنتظره باعث توقف موقت صفحه شد. برای بازگشت به بازی، صفحه را بازنشانی کنید.
            </p>
            <p className="mt-3 break-all rounded-lg bg-black/40 p-2.5 font-num text-xs text-stone-400" dir="ltr">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-4 w-full rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-bold text-stone-950 hover:bg-amber-400"
            >
              بازنشانی و ادامه
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
