import React, { useMemo, useState } from 'react';
import { Bookmark } from 'lucide-react';
import ResilientImage from '../components/ResilientImage';
import wellnessNutritionImg from '../assets/images/wellness_nutrition_1795973036180.jpg';

const TIPS = [
  {
    id: '1',
    category: 'Hydration',
    readTime: '2 min read',
    title: 'Stay Hydrated',
    description:
      'Drink plenty of water throughout the day to support circulation, digestion, and cognitive clarity.',
  },
  {
    id: '2',
    category: 'Movement',
    readTime: '3 min read',
    title: 'Exercise Regularly',
    description:
      'Engage in at least 30 minutes of moderate physical activity every day to strengthen cardiovascular endurance.',
  },
  {
    id: '3',
    category: 'Nutrition',
    readTime: '4 min read',
    title: 'Eat a Balanced Diet',
    description:
      'Include a variety of colorful fruits, leafy vegetables, lean proteins, and whole grains in your daily meals.',
  },
  {
    id: '4',
    category: 'Sleep',
    readTime: '2 min read',
    title: 'Prioritize Restorative Sleep',
    description:
      'Aim for 7 to 8 hours of consistent nightly sleep in a cool, screen-free environment.',
  },
];

const CATEGORIES = ['All', 'Hydration', 'Movement', 'Nutrition', 'Sleep'];

const HealthTipsScreen: React.FC = () => {
  const [category, setCategory] = useState('All');
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>({});

  const visibleTips = useMemo(() => {
    if (category === 'All') return TIPS;
    return TIPS.filter((t) => t.category === category);
  }, [category]);

  const toggleSave = (id: string) => {
    setSavedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            Health Tips &amp; Wellness
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Practical everyday guidance for preventive wellbeing
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-200/70 p-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                category === cat ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Featured Wellness Spotlight */}
      <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch rounded-2xl border border-slate-200/90 bg-white overflow-hidden">
        <div className="lg:col-span-5 relative min-h-[200px]">
          <ResilientImage
            src={wellnessNutritionImg}
            alt="Fresh citrus water and balanced breakfast bowl"
            className="h-full w-full object-cover lg:absolute lg:inset-0"
          />
        </div>
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center">
          <p className="text-xs font-medium text-[#2260FF]">
            Weekly Focus <span aria-hidden="true">·</span> Preventive Nutrition
          </p>
          <h3 className="mt-1.5 font-display text-xl font-bold text-slate-900">
            Build steady daily energy with morning hydration and fiber
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Pairing early hydration with antioxidant-rich berries, whole oats, and leafy greens
            helps maintain steady blood sugar and reduces midday fatigue.
          </p>
        </div>
      </div>

      {/* Tips Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {visibleTips.map((tip) => {
          const bookmarked = Boolean(savedIds[tip.id]);
          return (
            <article
              key={tip.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs text-slate-500">
                    <span>{tip.category}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{tip.readTime}</span>
                  </p>
                  <button
                    type="button"
                    onClick={() => toggleSave(tip.id)}
                    aria-label={bookmarked ? `Remove ${tip.title} bookmark` : `Bookmark ${tip.title}`}
                    className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors cursor-pointer ${
                      bookmarked
                        ? 'bg-[#EFF4FF] text-[#2260FF]'
                        : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'
                    }`}
                  >
                    <Bookmark className="h-4 w-4" fill={bookmarked ? 'currentColor' : 'none'} />
                  </button>
                </div>
                <h3 className="mt-2 font-display text-base font-bold text-slate-900">{tip.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{tip.description}</p>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};

export default HealthTipsScreen;
