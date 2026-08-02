function InfoRow({ label, value, children }) {
    return (
        <div className="info-row">
            <span className="info-label">{label}</span>
            <span className="info-value">{children ?? value}</span>
        </div>
    );
}

export default InfoRow;
