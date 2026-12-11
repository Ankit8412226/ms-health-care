"use client";
import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { useApp } from "@/context/AppContext";
import { categoryHref, productAlt, productEnquiryHref } from "@/lib/links";
import { Product } from "@/types";
import ProductCard from "@/components/ProductCard";
import {
  Star, Heart, ShoppingCart, AlertCircle, ShieldCheck, MessageCircle
} from "lucide-react";
import SafeImage from "@/components/SafeImage";
import type { ProductContent } from "@/lib/productContent";

// The product is fetched on the server (app/product/[slug]/page.tsx) and passed in,
// so its full content is in the initial HTML for search engines.
/**
 * `similar`: same-salt substitutes, matched server-side across the whole
 * catalogue (see src/lib/salt.ts). Only same-salt products are ever shown;
 * when there are none the section says so instead of padding with unrelated
 * products.
 */
export default function DetailPage({
  initialProduct,
  similar = [],
  saltPage,
  manufacturerPage,
  content,
  onco = false,
}: {
  initialProduct: Product;
  similar?: Product[];
  /** The generic's price-comparison page, e.g. /salt/imatinib. */
  saltPage?: { href: string; label: string; brands: number };
  /** The manufacturer's page, e.g. /manufacturer/hetero-healthcare. */
  manufacturerPage?: string;
  /** Description / uses / side effects, cleaned up on the server (lib/productContent). */
  content?: ProductContent;
  /** Cancer medicine: breadcrumb goes through the Onco Medicines hub instead of Shop. */
  onco?: boolean;
}) {
  const { addToCart, wishlist, toggleWishlist, setActivePage, user } = useApp();

  const [activeTab, setActiveTab] = useState<"desc" | "benefits" | "use" | "side">("desc");
  const [quantity, setQuantity] = useState(1);

  // Mobile sticky buy bar: shown once the main action area scrolls out of view.
  const actionRef = useRef<HTMLDivElement>(null);
  const [showStickyBar, setShowStickyBar] = useState(false);
  useEffect(() => {
    const el = actionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([entry]) => setShowStickyBar(!entry.isIntersecting && entry.boundingClientRect.top < 0));
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const [isZoomed, setIsZoomed] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [product] = useState<Product>(initialProduct);
  const enquiryHref = productEnquiryHref(product);
  const [selectedImage, setSelectedImage] = useState<string>(initialProduct.image);

  // Product Reviews States
  const [reviewsList, setReviewsList] = useState<any[]>([]);
  // Verified-purchase rating from the reviews API (the stored product rating
  // includes seeded sample reviews, so it is not shown).
  const [reviewStats, setReviewStats] = useState<{ rating: number; count: number }>({ rating: 0, count: 0 });
  const [isEligible, setIsEligible] = useState(false);
  const [loadingReviews, setLoadingReviews] = useState(true);
  const [submittingReview, setSubmittingReview] = useState(false);

  // Review Form Input States
  const [formRating, setFormRating] = useState(5);
  const [formComment, setFormComment] = useState("");
  const [reviewError, setReviewError] = useState("");
  const [reviewSuccess, setReviewSuccess] = useState(false);

  const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001/api";

  const reviewProductId = product.id;

  const fetchReviews = useCallback(async () => {
    if (!reviewProductId) return;
    try {
      const res = await fetch(`${API_URL}/reviews/${reviewProductId}`);
      if (res.ok) {
        const json = await res.json();
        if (json.success && json.data) {
          setReviewsList(json.data);
          setReviewStats(json.stats ?? { rating: 0, count: 0 });
        }
      }
    } catch (err) {
      console.error("Error fetching reviews:", err);
    } finally {
      setLoadingReviews(false);
    }
  }, [reviewProductId, API_URL]);

  const checkEligibility = useCallback(async () => {
    if (!reviewProductId || !user || !user.token) {
      setIsEligible(false);
      return;
    }
    try {
      const res = await fetch(`${API_URL}/reviews/${reviewProductId}/eligible`, {
        headers: {
          Authorization: `Bearer ${user.token}`
        }
      });
      if (res.ok) {
        const json = await res.json();
        setIsEligible(!!(json.success && json.eligible));
      }
    } catch (err) {
      console.error("Error checking review eligibility:", err);
    }
  }, [reviewProductId, user, API_URL]);

  useEffect(() => {
    fetchReviews();
    checkEligibility();
  }, [reviewProductId, fetchReviews, checkEligibility]);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !user.token) return;
    if (!formComment.trim()) {
      setReviewError("Please write a comment for your review.");
      return;
    }
    setReviewError("");
    setSubmittingReview(true);
    try {
      const res = await fetch(`${API_URL}/reviews/${reviewProductId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user.token}`
        },
        body: JSON.stringify({
          rating: formRating,
          comment: formComment
        })
      });
      const json = await res.json();
      if (res.ok && json.success) {
        setReviewSuccess(true);
        setFormComment("");
        setFormRating(5);
        setIsEligible(false);
        fetchReviews();
      } else {
        setReviewError(json.message || "Failed to submit review.");
      }
    } catch (err) {
      setReviewError("Network error. Please try again.");
    } finally {
      setSubmittingReview(false);
    }
  };

  const isWished = wishlist.includes(product.id);
  // Whole rupees with Indian grouping: MRPs like 5596.89 otherwise show
  // floating-point noise ("Save ₹3597.8900000000003").
  const inr = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;
  const discount = (product.regularPrice > product.price && product.regularPrice > 0)
    ? Math.round(((product.regularPrice - product.price) / product.regularPrice) * 100)
    : 0;


  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setMousePos({ x, y });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-gray-500 mb-6">
        <Link href="/" className="hover:text-emerald-600">Home</Link>
        <span>/</span>
        {onco ? (
          <Link href="/onco-medicines" className="hover:text-emerald-600">Onco Medicines</Link>
        ) : (
          <Link href="/shop" className="hover:text-emerald-600">Shop</Link>
        )}
        <span>/</span>
        {product.category && (
          <>
            <Link href={categoryHref(product.category)} className="hover:text-emerald-600 capitalize">
              {product.categoryName || product.category}
            </Link>
            <span>/</span>
          </>
        )}
        <span className="text-gray-700 dark:text-gray-300 truncate max-w-[200px]">{product.name}</span>
      </nav>

      <div className="grid lg:grid-cols-12 gap-8 mb-12">
        {/* Images Column */}
        <div className="lg:col-span-5 space-y-4">
          <div
            className="relative w-full aspect-square bg-gray-50 dark:bg-gray-800 rounded-3xl overflow-hidden border border-gray-150 dark:border-gray-800 cursor-zoom-in"
            onMouseEnter={() => setIsZoomed(true)}
            onMouseLeave={() => setIsZoomed(false)}
            onMouseMove={handleMouseMove}
          >
            <SafeImage
              src={selectedImage || product.image}
              alt={productAlt(product)}
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover transition-transform duration-100"
              style={{
                transform: isZoomed ? "scale(2)" : "scale(1)",
                transformOrigin: `${mousePos.x}% ${mousePos.y}%`,
              }}
            />
            {product.prescriptionRequired && (
              <span className="absolute top-4 left-4 bg-emerald-600 text-white text-xs font-bold px-3 py-1.5 rounded-full flex items-center gap-1 shadow-lg">
                <ShieldCheck className="w-3.5 h-3.5" /> Prescription Required (Rx)
              </span>
            )}
            {discount > 0 && (
              <span className="absolute top-4 right-4 bg-red-500 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg">
                {discount}% OFF
              </span>
            )}
          </div>
          {/* Image gallery - uses product.images array from API */}
          <div className="grid grid-cols-4 gap-2">
            {(() => {
              const list = (product.images && product.images.length > 0)
                ? product.images
                : [{ id: 0, src: product.image, thumbnail: product.image, alt: product.name }];
              
              const paddedList = [...list];
              while (paddedList.length < 4 && paddedList[0]) {
                paddedList.push(paddedList[0]);
              }

              return paddedList.slice(0, 4).map((img, i) => {
                if (!img) return null;
                const imgSrc = img.src || product.image;
                const isSelected = (selectedImage || product.image) === imgSrc;
                return (
                  <div
                    key={`${img.id ?? ''}_${i}`}
                    onClick={() => setSelectedImage(imgSrc)}
                    className={`relative aspect-square rounded-xl bg-gray-50 dark:bg-gray-800 overflow-hidden border-2 cursor-pointer transition-all ${
                      isSelected
                        ? "border-emerald-500 shadow-md ring-2 ring-emerald-500/15"
                        : "border-emerald-500/20 hover:border-emerald-500/50"
                    }`}
                  >
                    <SafeImage
                      src={img.thumbnail || img.src || product.image}
                      alt={img.alt || productAlt(product)}
                      fill
                      sizes="100px"
                      className="object-cover hover:opacity-80"
                    />
                  </div>
                );
              });
            })()}
          </div>
        </div>

        {/* Info Column */}
        <div className="lg:col-span-7 space-y-6">
          <div>
            <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-widest">{product.brand || product.manufacturer}</span>
            <h1 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white mt-1">{product.name}</h1>
            {product.salt && (
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 font-mono">Composition: {product.salt}{product.dosage ? ` • ${product.dosage}` : ""}</p>
            )}
            {product.shortDescription && (
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-3.5 italic leading-relaxed border-l-2 border-emerald-500/30 pl-3">
                {product.shortDescription}
              </p>
            )}
          </div>

          {/* Rating: verified purchases only, hidden until there is one */}
          {reviewStats.count > 0 && (
            <div className="flex items-center gap-4 py-2 border-y border-gray-100 dark:border-gray-800">
              <div className="flex items-center gap-1 bg-emerald-50 dark:bg-emerald-950 px-2.5 py-1 rounded-lg">
                <Star className="w-4 h-4 fill-emerald-500 text-emerald-500" />
                <span className="text-sm font-bold text-emerald-700 dark:text-emerald-300">{reviewStats.rating}</span>
              </div>
              <span className="text-xs text-gray-500">
                {reviewStats.count} verified rating{reviewStats.count > 1 ? "s" : ""} &amp; review{reviewStats.count > 1 ? "s" : ""}
              </span>
            </div>
          )}

          {/* Price details */}
          <div className="space-y-1">
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-black text-gray-900 dark:text-white">{inr(product.price)}</span>
              {discount > 0 && (
                <>
                  <span className="text-lg text-gray-400 line-through">{inr(product.regularPrice)}</span>
                  <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">Save {inr(product.regularPrice - product.price)} ({discount}% off)</span>
                </>
              )}
            </div>
            <p className="text-xs text-gray-400">Inclusive of all taxes</p>
          </div>

          {/* Action Area */}
          <div ref={actionRef} className="flex flex-wrap items-center gap-4 bg-gray-50 dark:bg-gray-900/50 p-4 rounded-2xl border border-gray-100 dark:border-gray-800">
            <div className="flex items-center border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800 overflow-hidden">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="px-3 py-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 font-bold"
              >
                -
              </button>
              <span className="px-4 py-2 text-sm font-bold text-gray-800 dark:text-white">{quantity}</span>
              <button
                onClick={() => setQuantity(quantity + 1)}
                className="px-3 py-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 font-bold"
              >
                +
              </button>
            </div>

            <button
              onClick={() => addToCart(product, quantity)}
              className="flex-1 min-w-[150px] flex items-center justify-center gap-2 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl transition-all shadow-lg shadow-emerald-500/25"
            >
              <ShoppingCart className="w-5 h-5" /> Add to Cart
            </button>

            <button
              onClick={() => { addToCart(product, quantity); setActivePage("cart"); }}
              className="px-6 py-3 bg-gray-900 dark:bg-white text-white dark:text-gray-950 font-bold rounded-xl hover:bg-gray-800 dark:hover:bg-gray-100 transition-all"
            >
              Buy Now
            </button>

            <button
              onClick={() => toggleWishlist(product.id)}
              className="w-12 h-12 border border-gray-200 dark:border-gray-700 rounded-xl flex items-center justify-center hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-500 transition-colors"
            >
              <Heart className={`w-5 h-5 ${isWished ? "fill-red-500 text-red-500" : ""}`} />
            </button>
          </div>

          {/* Ask a pharmacist: high-value medicines are often bought after a quick chat */}
          <a
            href={enquiryHref}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 p-4 rounded-2xl border border-[#25D366]/40 bg-[#25D366]/5 hover:bg-[#25D366]/10 transition-colors"
          >
            <span className="w-10 h-10 rounded-xl bg-[#25D366] text-white flex items-center justify-center flex-shrink-0">
              <MessageCircle className="w-5 h-5" />
            </span>
            <span className="flex-1 min-w-0">
              <span className="block text-sm font-bold text-gray-900 dark:text-white">Ask a pharmacist on WhatsApp</span>
              <span className="block text-xs text-gray-500">Price, availability, substitutes or prescription help</span>
            </span>
            <span className="text-xs font-bold text-[#128C7E] dark:text-[#25D366] whitespace-nowrap">Chat now →</span>
          </a>

          {/* Quick Specifications list */}
          <div className="grid grid-cols-2 gap-4 text-xs">
            <div className="space-y-1">
              <span className="text-gray-400">Pack Size:</span>
              <p className="font-semibold text-gray-800 dark:text-gray-200">{product.packSize}</p>
            </div>
            <div className="space-y-1">
              <span className="text-gray-400">Dosage:</span>
              <p className="font-semibold text-gray-800 dark:text-gray-200">{product.dosage || "As prescribed"}</p>
            </div>
            <div className="space-y-1">
              <span className="text-gray-400">Manufacturer:</span>
              <p className="font-semibold text-gray-800 dark:text-gray-200">
                {manufacturerPage ? (
                  <Link href={manufacturerPage} className="hover:text-emerald-600 hover:underline">{product.manufacturer}</Link>
                ) : (
                  product.manufacturer
                )}
              </p>
            </div>
            <div className="space-y-1">
              <span className="text-gray-400">Storage:</span>
              <p className="font-semibold text-gray-800 dark:text-gray-200">{product.storage}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs / Medical Details */}
      <div className="mb-12 border-t border-gray-150 dark:border-gray-850 pt-8">
        <div className="flex border-b border-gray-200 dark:border-gray-700 overflow-x-auto gap-4 scrollbar-none">
          {([
              { id: "desc",     label: "Description" },
              { id: "benefits", label: "Uses" },
              { id: "use",      label: "How to Use" },
              { id: "side",     label: "Side Effects" },
            ] as const).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`pb-4 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${
                activeTab === tab.id
                  ? "border-emerald-600 text-emerald-600 dark:text-emerald-400"
                  : "border-transparent text-gray-500 hover:text-gray-800 dark:hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="py-6 text-sm text-gray-600 dark:text-gray-400 leading-relaxed max-w-4xl space-y-4">
          <div hidden={activeTab !== "desc"} className="space-y-4">
            <h2 className="sr-only">{product.name} – Description</h2>
            {(content?.description ?? [product.description]).map((t, i) => (
              <p key={i}>{t}</p>
            ))}
            {content?.howItWorks && (
              <>
                <h3 className="font-bold text-gray-900 dark:text-white">How {content.saltLabel || product.name} works</h3>
                <p>{content.howItWorks}</p>
              </>
            )}
            <div className="bg-amber-50 dark:bg-amber-950/30 p-4 rounded-xl border border-amber-200 dark:border-amber-900/50 flex gap-3 text-amber-800 dark:text-amber-300">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <p className="text-xs">
                <strong>Safety Advice:</strong> Clinical medicines should only be consumed as advised by registered healthcare practitioners. Never exceed standard doses.
              </p>
            </div>
          </div>
          <div hidden={activeTab !== "benefits"}>
            <h2 className="font-bold text-gray-900 dark:text-white mb-2">Uses of {product.name}</h2>
            {content ? (
              content.uses.length > 0 ? (
                <ul className="list-disc pl-5 space-y-1.5">
                  {content.uses.map((u) => <li key={u}>{u}</li>)}
                </ul>
              ) : (
                <p>Your doctor will explain what this medicine has been prescribed for. Ask our pharmacist on WhatsApp if you have questions.</p>
              )
            ) : (
              <p>{product.benefits}</p>
            )}
            {content && content.uses.length > 0 && (
              <p className="mt-3 text-xs text-gray-500">Your doctor decides whether this medicine is right for you.</p>
            )}
          </div>
          <div hidden={activeTab !== "use"}>
            <h2 className="font-bold text-gray-900 dark:text-white mb-2">How to use {product.name}</h2>
            <p>{content?.howToUse ?? product.howToUse}</p>
            {content && content.precautions.length > 0 && (
              <>
                <h3 className="font-bold text-gray-900 dark:text-white mt-5 mb-2">Precautions</h3>
                <ul className="list-disc pl-5 space-y-1.5">
                  {content.precautions.map((s) => <li key={s}>{s}</li>)}
                </ul>
              </>
            )}
          </div>
          <div hidden={activeTab !== "side"}>
            <h2 className="font-bold text-gray-900 dark:text-white mb-2">Side effects of {product.name}</h2>
            {(content?.sideEffects ?? product.sideEffects).length > 0 && (
              <>
                <p className="mb-2">Common side effects include:</p>
                <ul className="list-disc pl-5 space-y-1.5">
                  {(content?.sideEffects ?? product.sideEffects).map((s) => <li key={s}>{s}</li>)}
                </ul>
              </>
            )}
            {content?.sideEffectsNote && <p>{content.sideEffectsNote}</p>}
            <p className="mt-3">
              Not everyone gets these side effects. Tell your doctor about any side effect that bothers you or does not go away,
              and seek medical help at once for severe reactions.
            </p>
          </div>
        </div>
      </div>

      {/* ===== REVIEWS SECTION ===== */}
      <div className="border-t border-gray-150 dark:border-gray-850 pt-12 pb-6">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Patient Reviews &amp; Ratings</h2>
        
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Reviews List */}
          <div className="lg:col-span-7 space-y-4">
            {loadingReviews ? (
              <p className="text-sm text-gray-400">Loading reviews...</p>
            ) : reviewsList.length === 0 ? (
              <div className="p-6 bg-gray-50 dark:bg-gray-900/50 rounded-2xl text-center border border-dashed border-gray-200 dark:border-gray-800">
                <p className="text-sm text-gray-500 font-medium">No reviews yet for this cancer medicine.</p>
                <p className="text-xs text-gray-400 mt-1">Be the first verified buyer to share your clinical review.</p>
              </div>
            ) : (
              <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 scrollbar-thin">
                {reviewsList.map((rev) => (
                  <div key={rev._id} className="p-4 bg-gray-50 dark:bg-gray-900/40 rounded-2xl border border-gray-100 dark:border-gray-800 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-gray-850 dark:text-gray-200">{rev.userName}</span>
                        <span className="text-[10px] text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 px-1.5 py-0.5 rounded-full font-bold">Verified Buyer</span>
                      </div>
                      <span className="text-[10px] text-gray-405 font-medium">{new Date(rev.createdAt).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center gap-0.5">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className={`w-3.5 h-3.5 ${i < rev.rating ? "fill-emerald-500 text-emerald-500" : "text-gray-300"}`} />
                      ))}
                    </div>
                    <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed whitespace-pre-line">{rev.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Review Form */}
          <div className="lg:col-span-5 bg-gray-50 dark:bg-gray-900/45 p-6 rounded-3xl border border-gray-150 dark:border-gray-800">
            {isEligible ? (
              <form onSubmit={handleSubmitReview} className="space-y-4">
                <h3 className="font-bold text-gray-900 dark:text-white text-base">Write a Review</h3>
                <p className="text-[10px] text-gray-400 leading-normal">
                  Thank you for your purchase! Your feedback helps other oncologists and patients choose authentic medications.
                </p>

                {reviewError && (
                  <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-500 text-xs font-semibold rounded-xl">
                    {reviewError}
                  </div>
                )}

                {/* Rating star selectors */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 dark:text-gray-400 uppercase tracking-widest block">Star Rating</label>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        type="button"
                        key={star}
                        onClick={() => setFormRating(star)}
                        className="p-1 hover:scale-110 active:scale-95 transition-all text-gray-300 hover:text-emerald-500 cursor-pointer"
                      >
                        <Star className={`w-6 h-6 ${star <= formRating ? "fill-emerald-500 text-emerald-500" : "text-gray-300"}`} />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 dark:text-gray-400 uppercase tracking-widest block">Review Comments</label>
                  <textarea
                    rows={4}
                    value={formComment}
                    onChange={(e) => setFormComment(e.target.value)}
                    placeholder="Describe your therapy experience, shipment condition, efficacy, etc."
                    className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-2.5 text-xs text-gray-800 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 resize-none font-medium"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submittingReview}
                  className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-bold rounded-xl text-xs transition-all shadow-md shadow-emerald-500/15 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  Submit Review
                </button>
              </form>
            ) : reviewSuccess ? (
              <div className="text-center py-6 space-y-2">
                <div className="w-12 h-12 bg-emerald-50 dark:bg-emerald-950 text-emerald-600 rounded-full flex items-center justify-center mx-auto text-lg font-bold">
                  ✓
                </div>
                <h4 className="font-bold text-gray-900 dark:text-white text-sm">Review Submitted!</h4>
                <p className="text-xs text-gray-400">Bhai, thank you for your submission. Your review was posted successfully!</p>
              </div>
            ) : (
              <div className="p-4 bg-emerald-550/5 dark:bg-emerald-500/5 rounded-2xl border border-emerald-500/10 text-center space-y-2.5">
                <span className="text-lg">🔒</span>
                <h4 className="font-bold text-gray-850 dark:text-white text-xs">Review Locked</h4>
                <p className="text-[10px] text-gray-400 leading-normal max-w-xs mx-auto">
                  Only verified buyers who have purchased and received this product from Onco Life India can leave feedback reviews.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Similar products */}
      <div className="border-t border-gray-150 dark:border-gray-850 pt-12">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-1">Similar Products</h2>
        {product.salt && (
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
            Substitutes with the same salt composition: <span className="font-medium text-gray-700 dark:text-gray-300">{product.salt}</span>
          </p>
        )}
        {similar.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {similar.slice(0, 8).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        ) : (
          <p className="mt-4 text-sm text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-900 border border-gray-150 dark:border-gray-850 rounded-xl px-4 py-6 text-center">
            No similar products available with the same salt composition.
          </p>
        )}
        {saltPage && (
          <Link
            href={saltPage.href}
            className="inline-flex items-center gap-1 mt-6 text-sm font-semibold text-emerald-600 hover:text-emerald-700 hover:underline"
          >
            {`Compare all ${saltPage.brands} ${saltPage.label} brands & prices →`}
          </Link>
        )}
      </div>

      {/* Mobile sticky buy bar (sits above the bottom navigation) */}
      <div className="h-20 md:hidden" aria-hidden="true" />
      <div
        className={`md:hidden fixed left-0 right-0 bottom-16 z-30 px-3 pb-2 transition-all duration-300 ${
          showStickyBar ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0 pointer-events-none"
        }`}
      >
        <div className="flex items-center gap-2 p-2.5 rounded-2xl bg-white/95 dark:bg-gray-950/95 backdrop-blur-xl border border-gray-200 dark:border-gray-800 shadow-2xl">
          <div className="flex-1 min-w-0 pl-1">
            <div className="text-[11px] text-gray-500 truncate">{product.name}</div>
            <div className="text-base font-black text-gray-900 dark:text-white leading-tight">{inr(product.price)}</div>
          </div>
          <a
            href={enquiryHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Ask on WhatsApp"
            className="w-11 h-11 rounded-xl bg-[#25D366] text-white flex items-center justify-center flex-shrink-0"
          >
            <MessageCircle className="w-5 h-5" />
          </a>
          <button
            onClick={() => addToCart(product, quantity)}
            className="h-11 px-4 flex items-center gap-1.5 bg-emerald-600 active:bg-emerald-700 text-white text-sm font-bold rounded-xl shadow-lg shadow-emerald-500/25 flex-shrink-0"
          >
            <ShoppingCart className="w-4 h-4" /> Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
}
