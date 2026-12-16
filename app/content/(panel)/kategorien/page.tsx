import type { Metadata } from "next";
import { Flash, type FlashParams } from "@/components/content/Flash";
import { deleteCategory, saveCategory } from "@/lib/content/actions";
import { requireAdmin } from "@/lib/content/guard";

export const metadata: Metadata = { title: "Kategorien" };

type Category = { id: string; slug: string; name: string; description: string; position: number };

function CategoryFields({ category }: { category?: Category }) {
  return (
    <>
      {category && <input type="hidden" name="id" value={category.id} />}
      <div className="field-grid">
        <label>
          Name
          <input type="text" name="name" required defaultValue={category?.name ?? ""} />
        </label>
        <label>
          Adresse (Slug)
          <input type="text" name="slug" defaultValue={category?.slug ?? ""} />
        </label>
        <label>
          Reihenfolge
          <input type="number" name="position" defaultValue={category?.position ?? 0} />
        </label>
      </div>
      <label>
        Beschreibung
        <input type="text" name="description" defaultValue={category?.description ?? ""} />
      </label>
    </>
  );
}

export default async function CategoriesPage({ searchParams }: { searchParams: FlashParams }) {
  const params = await searchParams;
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("categories").select("id, slug, name, description, position").order("position");
  const categories = (data ?? []) as Category[];

  return (
    <>
      <h1>Kategorien</h1>
      <p className="muted">Die Kategorien bilden die Themen in der Seitenleiste und auf der Hauptseite. Kleinere Zahl steht weiter oben.</p>
      <Flash params={params} />

      {categories.map((category) => (
        <div key={category.id} style={{ marginBottom: "1rem" }}>
          <form className="form" action={saveCategory}>
            <fieldset>
              <legend>{category.name}</legend>
              <CategoryFields category={category} />
              <div className="row">
                <button className="button small" type="submit">
                  Speichern
                </button>
                <button className="button small danger" type="submit" formAction={deleteCategory} formNoValidate>
                  Löschen
                </button>
              </div>
            </fieldset>
          </form>
        </div>
      ))}

      <h2>Neue Kategorie</h2>
      <form className="form" action={saveCategory}>
        <CategoryFields />
        <div className="row">
          <button className="button" type="submit">
            Anlegen
          </button>
        </div>
      </form>
    </>
  );
}
