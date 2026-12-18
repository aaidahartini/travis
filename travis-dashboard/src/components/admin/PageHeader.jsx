export default function PageHeader({title, subtitle, children}){
    return (
        <div className="mb-6 flex items-start justify-between gap-4">
            <div>
                <h2 className="text-2xl font-bold">{title}</h2>
                {subtitle && <p className="text-sm text-gray-500 dark:text-gray-400">{subtitle}</p>}
            </div>
            {children}
        </div>
    );
}