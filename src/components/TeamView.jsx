import { TAG_OPTIONS } from '../constants/appConstants';

export function TeamView({ state, setState }) {
  const addEmployee = (formData) => {
    const tags = TAG_OPTIONS.filter((tag) => formData.getAll('tags').includes(tag));
    setState((prev) => ({
      ...prev,
      employees: [...prev.employees, {
        id: `e${Date.now()}`,
        firstName: formData.get('firstName'),
        lastName: formData.get('lastName'),
        area: formData.get('area'),
        role: formData.get('role'),
        isLead: formData.get('isLead') === 'on',
        tags
      }]
    }));
  };

  return (
    <section className="card">
      <h2>Teamverwaltung</h2>
      <form className="grid three" onSubmit={(e) => { e.preventDefault(); addEmployee(new FormData(e.currentTarget)); e.currentTarget.reset(); }}>
        <input name="firstName" placeholder="Vorname" required />
        <input name="lastName" placeholder="Nachname" required />
        <input name="role" placeholder="Rolle" defaultValue="Support" />
        <select name="area"><option value="werkseinbau">Werkseinbau</option><option value="fr">FR</option><option value="de">DE</option><option value="other">Other</option></select>
        <label><input type="checkbox" name="isLead" /> Leitung</label>
        <div className="tag-list">{TAG_OPTIONS.map((tag) => <label key={tag}><input type="checkbox" name="tags" value={tag} />{tag}</label>)}</div>
        <button type="submit">Mitarbeiter hinzufügen</button>
      </form>
    </section>
  );
}
