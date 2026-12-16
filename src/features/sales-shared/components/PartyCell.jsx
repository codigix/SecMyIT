/** Customer name with the engagement it belongs to, used in every Sales list. */
export default function PartyCell({ name, engagement }) {
  return (
    <div className="party-cell">
      <strong>{name}</strong>
      {engagement && <small title={engagement}>{engagement}</small>}
    </div>
  );
}