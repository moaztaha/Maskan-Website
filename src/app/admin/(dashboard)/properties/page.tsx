import Link from "next/link";
import { Plus, Search, SlidersHorizontal, ChevronLeft, ChevronRight } from "lucide-react";
import { getAdminProperties } from "@/server/queries/properties";
import { Badge } from "@/components/ui/Badge";
import { PropertyActions } from "@/components/admin/properties/PropertyActions";

type SearchParams = Record<string, string | string[] | undefined>;
const statuses = ["DRAFT", "PUBLISHED", "SOLD"] as const;
const types = ["APARTMENT", "VILLA", "DUPLEX", "LAND", "SHOP", "OFFICE", "CHALET"] as const;
function value(param: string | string[] | undefined) { return Array.isArray(param) ? param[0] : param; }
function queryHref(params: { page: number; search?: string; status?: string; type?: string; sort?: string }) {
    const query = new URLSearchParams();
    for (const [key, item] of Object.entries(params)) if (item) query.set(key, String(item));
    return `/admin/properties?${query.toString()}`;
}

const statusVariant = { PUBLISHED: "success", DRAFT: "neutral", SOLD: "warning" } as const;
const statusLabel = { PUBLISHED: "Published", DRAFT: "Draft", SOLD: "Sold" } as const;

export default async function PropertiesPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
    const params = await searchParams;
    const rawPage = Number(value(params.page));
    const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;
    const search = value(params.search)?.trim() ?? "";
    const statusParam = value(params.status);
    const typeParam = value(params.type);
    const sortParam = value(params.sort);
    const status = statuses.find((item) => item === statusParam);
    const type = types.find((item) => item === typeParam);
    const sort = sortParam === "price_asc" || sortParam === "price_desc" ? sortParam : "newest";
    const { items: properties, total, pageSize } = await getAdminProperties({ page, search, status, type, sort });
    const totalPages = Math.max(1, Math.ceil(total / pageSize));

    return (
        <div className="space-y-6 pb-10">

            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div><p className="text-xs text-text-muted">Dashboard / Properties</p><h1 className="mt-2 font-[var(--font-cairo)] text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">Properties</h1><p className="mt-1 text-sm text-text-secondary">Manage your property listings.</p></div>
                <Link href="/admin/properties/new" className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold !text-white shadow-sm hover:bg-primary-hover"><Plus size={18} aria-hidden="true" />Add New Property</Link>
            </div>

            <section className="overflow-hidden rounded-xl border border-border bg-bg-surface shadow-xs">
                <form action="/admin/properties" className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                    <label className="relative block w-full sm:max-w-sm"><Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" aria-hidden="true" /><input name="search" defaultValue={search} aria-label="Search properties" placeholder="Search properties..." className="h-10 w-full rounded-lg border border-border bg-bg-page pl-9 pr-3 text-sm text-text-primary outline-none focus:border-primary focus:ring-2 focus:ring-primary/15" /></label>
                    <div className="flex flex-wrap gap-2"><select name="status" defaultValue={status ?? ""} aria-label="Filter by status" className="h-10 rounded-lg border border-border bg-bg-page px-3 text-sm text-text-secondary"><option value="">All Status</option><option value="PUBLISHED">Published</option><option value="DRAFT">Draft</option><option value="SOLD">Sold</option></select><select name="type" defaultValue={type ?? ""} aria-label="Filter by type" className="h-10 rounded-lg border border-border bg-bg-page px-3 text-sm text-text-secondary cursor-pointer"><option value="">All Types</option>{types.map((item) => <option key={item} value={item}>{item.replaceAll("_", " ").toLowerCase().replace(/\b\w/g, (character) => character.toUpperCase())}</option>)}</select><select name="sort" defaultValue={sort} aria-label="Sort properties" className="h-10 rounded-lg border border-border bg-bg-page px-3 text-sm text-text-secondary"><option value="newest">Newest</option><option value="price_asc">Price: low to high</option><option value="price_desc">Price: high to low</option></select><button type="submit" className="inline-flex h-10 items-center gap-2 rounded-lg border border-border px-3 text-sm text-text-secondary cursor-pointer"><SlidersHorizontal size={16} />Apply</button></div>
                </form>
                <div className="hidden overflow-x-auto lg:block">
                    <PropertiesTable properties={properties} />
                </div>
                <div className="space-y-3 p-4 lg:hidden">
                    {properties.length > 0 ? properties.map((property) => (
                        <article key={property.id} className="rounded-xl border border-border bg-bg-page p-4 shadow-xs">
                            <div className="flex items-start gap-3">
                                <div className="size-16 shrink-0 overflow-hidden rounded-lg bg-bg-subtle">
                                    {property.images[0] && <img src={property.images[0].url} alt="" className="size-full object-cover" />}
                                </div>
                                <div className="min-w-0 flex-1">
                                    <h2 className="break-words text-sm font-semibold text-text-primary">{property.title}</h2>
                                    <p className="mt-1 text-xs text-text-muted">{property.purpose === "SALE" ? "For Sale" : "For Rent"}</p>
                                    <div className="mt-2"><Badge variant={statusVariant[property.status]} size="sm" dot>{statusLabel[property.status]}</Badge></div>
                                </div>
                            </div>
                            <dl className="mt-4 grid grid-cols-2 gap-x-3 gap-y-3 border-t border-border pt-4 text-sm">
                                <div className="col-span-2 min-w-0"><dt className="text-xs text-text-muted">Location</dt><dd className="mt-0.5 break-words text-text-secondary">{property.area.city.name}, {property.area.name}</dd></div>
                                <div><dt className="text-xs text-text-muted">Type</dt><dd className="mt-0.5 capitalize text-text-secondary">{property.type.replaceAll("_", " ").toLowerCase()}</dd></div>
                                <div><dt className="text-xs text-text-muted">Price</dt><dd className="mt-0.5 font-semibold text-text-primary">EGP {Number(property.price).toLocaleString("en-US")}</dd></div>
                                <div className="col-span-2"><dt className="text-xs text-text-muted">Listed</dt><dd className="mt-0.5 text-text-secondary">{property.createdAt.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</dd></div>
                            </dl>
                            <div className="mt-4 border-t border-border pt-3">
                                <PropertyActions propertyId={property.id} title={property.title} mobile />
                            </div>
                        </article>
                    )) : <div className="rounded-xl border border-border bg-bg-page px-5 py-12 text-center text-sm text-text-muted">No properties found.</div>}
                </div>
                {totalPages > 1 && <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-border bg-bg-subtle/40 px-4 sm:px-6 py-3 text-xs text-text-muted"><span>Showing <strong className="text-text-primary font-medium">{(page - 1) * pageSize + 1}</strong> to <strong className="text-text-primary font-medium">{Math.min(page * pageSize, total)}</strong> of <strong className="text-text-primary font-medium">{total}</strong> results</span><nav className="flex items-center gap-1.5" aria-label="Property pages"><Link aria-disabled={page <= 1} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-border bg-bg-surface text-text-primary hover:bg-bg-subtle aria-disabled:pointer-events-none aria-disabled:opacity-40" href={queryHref({ page: Math.max(1, page - 1), search, status, type, sort })}><ChevronLeft size={14} />Previous</Link>{Array.from({ length: totalPages }, (_, index) => { const pageNumber = index + 1; return <Link key={pageNumber} aria-current={pageNumber === page ? "page" : undefined} className={`inline-flex h-8 w-8 items-center justify-center rounded-lg text-xs font-semibold ${pageNumber === page ? "bg-primary !text-white shadow-xs" : "border border-border bg-bg-surface text-text-primary hover:bg-bg-subtle"}`} href={queryHref({ page: pageNumber, search, status, type, sort })}>{pageNumber}</Link>; })}<Link aria-disabled={page >= totalPages} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-border bg-bg-surface text-text-primary hover:bg-bg-subtle aria-disabled:pointer-events-none aria-disabled:opacity-40" href={queryHref({ page: Math.min(totalPages, page + 1), search, status, type, sort })}>Next<ChevronRight size={14} /></Link></nav></div>}
            </section>
        </div>
    );
}

function PropertiesTable({ properties }: { properties: Awaited<ReturnType<typeof getAdminProperties>>["items"] }) {
    return (
        <table className="w-full min-w-[760px] border-collapse text-left text-sm">
            <thead><tr className="border-b border-border bg-bg-subtle/70 text-xs font-semibold uppercase tracking-wider text-text-secondary"><th className="px-5 py-3.5">Property</th><th className="px-5 py-3.5">Location</th><th className="px-5 py-3.5">Type</th><th className="px-5 py-3.5">Price</th><th className="px-5 py-3.5">Status</th><th className="px-5 py-3.5">Listed</th><th className="px-5 py-3.5 text-right">Action</th></tr></thead>
            <tbody className="divide-y divide-border">
                {properties.map((property) => <tr key={property.id} className="hover:bg-bg-subtle/40">
                    <td className="px-5 py-4"><div className="flex items-center gap-3"><div className="size-12 shrink-0 overflow-hidden rounded-lg bg-bg-subtle">{property.images[0] && <img src={property.images[0].url} alt="" className="size-full object-cover" />}</div><div className="min-w-0"><p className="max-w-64 truncate font-semibold text-text-primary">{property.title}</p><p className="mt-1 text-xs text-text-muted">{property.purpose === "SALE" ? "For Sale" : "For Rent"}</p></div></div></td>
                    <td className="px-5 py-4 text-text-secondary">{property.area.city.name}, {property.area.name}</td><td className="px-5 py-4 text-text-secondary">{property.type.replaceAll("_", " ").toLowerCase()}</td><td className="whitespace-nowrap px-5 py-4 font-semibold text-text-primary">EGP {Number(property.price).toLocaleString("en-US")}</td><td className="px-5 py-4"><Badge variant={statusVariant[property.status]} size="sm" dot>{statusLabel[property.status]}</Badge></td><td className="whitespace-nowrap px-5 py-4 text-text-secondary">{property.createdAt.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</td><td className="px-5 py-4 text-right"><PropertyActions propertyId={property.id} title={property.title} /></td>
                </tr>)}
                {properties.length === 0 && <tr><td colSpan={7} className="px-5 py-14 text-center text-sm text-text-muted">No properties found.</td></tr>}
            </tbody>
        </table>
    );
}
