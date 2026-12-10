import type { ReactNode } from 'react';

interface Props {
    children: ReactNode;
    inner?: boolean;
}

function focusPage(main: HTMLElement | null) {
    main?.focus({ preventScroll: true });
}

export default function EditorialPage({ children, inner = false }: Props) {
    return (
        <main className={inner ? 'editorial editorial-inner' : 'editorial'} tabIndex={-1} ref={focusPage}>
            {children}
        </main>
    );
}
