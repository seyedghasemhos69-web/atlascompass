"use client";

/**
 * Reusable status selector for internal admin forms.
 *
 * Renders a <label> + <select> for the draft / published status field
 * that appears in every content-entity admin page (Guides, Departments,
 * Facilities, Medical Knowledge). Not used by Hospital admin, which
 * has no publication status concept.
 *
 * Controlled component — caller owns the state.
 */
type AdminStatusSelectProps = {
  value: string;
  onChange: (value: string) => void;
};

export function AdminStatusSelect({ value, onChange }: AdminStatusSelectProps) {
  return (
    <label>
      Status
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="draft">Draft</option>
        <option value="published">Published</option>
      </select>
    </label>
  );
}
