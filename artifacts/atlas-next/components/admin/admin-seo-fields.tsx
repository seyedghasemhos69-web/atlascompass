"use client";

/**
 * Reusable SEO field pair for internal admin forms.
 *
 * Renders the SEO Title (optional) and SEO Description (optional) inputs
 * that appear in every capability admin page (Guides, Departments,
 * Facilities, Medical Knowledge). Not used by Hospital admin, which
 * predates the seoTitle/seoDescription pattern.
 *
 * Controlled component — caller owns the state and passes values +
 * callbacks down. The empty-string-to-null conversion (toPayload pattern)
 * stays in the admin page itself, not here.
 */
type AdminSeoFieldsProps = {
  seoTitle: string;
  seoDescription: string;
  onSeoTitleChange: (value: string) => void;
  onSeoDescriptionChange: (value: string) => void;
};

export function AdminSeoFields({
  seoTitle,
  seoDescription,
  onSeoTitleChange,
  onSeoDescriptionChange,
}: AdminSeoFieldsProps) {
  return (
    <>
      <label>
        SEO Title (optional)
        <input value={seoTitle} onChange={(e) => onSeoTitleChange(e.target.value)} />
      </label>

      <label>
        SEO Description (optional)
        <textarea
          rows={2}
          value={seoDescription}
          onChange={(e) => onSeoDescriptionChange(e.target.value)}
        />
      </label>
    </>
  );
}
