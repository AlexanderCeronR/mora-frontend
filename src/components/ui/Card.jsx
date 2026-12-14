export default function Card({
    children,
    style: extraStyle = {},
    onClick,
    hoverable = false
}) {
    const interactiva = Boolean(onClick || hoverable);

    return (
        <div
            onClick={onClick}
            className={interactiva ? 'ui-card is-hoverable' : 'ui-card'}
            style={{
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-lg)',
                padding: 'var(--space-5)',
                transition: 'transform 220ms var(--ease-out), box-shadow 220ms var(--ease-out), border-color 220ms ease',
                cursor: interactiva ? 'pointer' : 'default',
                ...extraStyle
            }}>
            {children}
        </div>
    );
}
