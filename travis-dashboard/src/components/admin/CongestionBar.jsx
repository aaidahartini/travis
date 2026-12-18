export default function CongestionBar({ pct, color}){
    return (
        <div className="h-2 w-full rounded-full bg-gray-100 dark:bg-gray-700">
            <div className="h-2 rounded-full" style={{width: '${pct}%', background: color}} />
        </div>
    )
}