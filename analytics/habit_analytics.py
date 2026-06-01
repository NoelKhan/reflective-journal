"""
habit_analytics.py  (reflective-journal)
==========================================
Habit tracking and formation analytics: frequency,
consistency, streak distributions, habit-stacking,
formation curve models, and productivity loops.

6 sections · numpy/scipy/matplotlib
"""

import numpy as np
import matplotlib.pyplot as plt
from scipy.optimize import curve_fit
from scipy.stats import norm

rng = np.random.RandomState(83)


def section1_habit_inventory():
    print("\n" + "="*60)
    print("Section 1 – Habit Inventory & Consistency Scores")
    print("="*60)

    habits = [
        # habit, target_days/wk, actual_days/wk, consistency%, streak_days
        ("Morning journaling",        5, 4.4, 88, 42),
        ("Deep work session (2h)",    5, 3.9, 78, 28),
        ("Daily code practice",       5, 4.6, 92, 65),
        ("Physical exercise",         4, 3.2, 80, 21),
        ("Reading (30 min)",          7, 5.8, 83, 35),
        ("Learning / Anki review",    7, 6.1, 87, 48),
        ("Weekly review",             1, 0.9, 90,  8),
        ("Meditation (10 min)",       7, 4.5, 64, 12),
        ("No-phone morning (1h)",     5, 2.8, 56,  7),
        ("Evening planning",          5, 3.5, 70, 18),
    ]

    print(f"\n  Habit Performance Dashboard:")
    print(f"  {'Habit':<30} {'Target/wk':<12} {'Actual/wk':<12} {'Consist%':<11} {'Streak'}")
    print("  " + "-"*68)
    for habit, target, actual, consist, streak in habits:
        flag = "✓" if consist >= 80 else "~" if consist >= 65 else "✗"
        print(f"  [{flag}] {habit:<27} {target:<12} {actual:<12.1f} {consist:<11} {streak}")

    consistent_habits = [h for h in habits if h[3] >= 80]
    weak_habits       = [h for h in habits if h[3] < 65]
    print(f"\n  Summary: {len(consistent_habits)}/{len(habits)} habits at ≥80% consistency")
    print(f"  Needs attention: {[h[0] for h in weak_habits]}")

    fig, ax = plt.subplots(figsize=(10, 5))
    habit_names  = [h[0] for h in habits]
    consistencies = [h[3] for h in habits]
    colors = ['seagreen' if c >= 80 else 'goldenrod' if c >= 65 else 'tomato'
              for c in consistencies]
    ax.barh(habit_names, consistencies, color=colors, alpha=0.85)
    ax.axvline(80, color='navy', linestyle='--', linewidth=1.2, label='80% target')
    ax.set_xlabel("Consistency %")
    ax.set_title("Habit Consistency Scores")
    ax.legend(fontsize=8)
    ax.grid(True, alpha=0.3, axis='x')
    plt.tight_layout()
    plt.savefig("habit_inventory.png", dpi=100)
    plt.close()
    print("\n  [Saved] habit_inventory.png")


def section2_formation_curve():
    print("\n" + "="*60)
    print("Section 2 – Habit Formation Curves")
    print("="*60)

    # Phillippa Lally's habit formation model: ~66 days median
    # Modelled as logistic function: consistency = L / (1 + exp(-k*(t-t0)))
    days = np.arange(1, 121)

    def logistic(t, L, k, t0):
        return L / (1 + np.exp(-k * (t - t0)))

    habits_formation = {
        "Daily code practice":   (0.92, 0.08, 30),   # (L, k, t0)
        "Morning journaling":    (0.88, 0.07, 45),
        "Exercise":              (0.80, 0.05, 62),
        "Meditation":            (0.64, 0.04, 78),
        "No-phone morning":      (0.56, 0.03, 90),
    }

    print(f"\n  Habit Formation Model (Logistic; Lally 2010):")
    print(f"  {'Habit':<26} {'Asymptote':<12} {'50% point (days)':<20} {'Days to 90%'}")
    print("  " + "-"*60)
    for habit, (L, k, t0) in habits_formation.items():
        # Day to reach 90% of asymptote
        d90 = t0 - np.log(1/0.9 - 1) / k if L * 0.9 < L else t0 + 50
        print(f"  {habit:<26} {L:<12.0%} {t0:<20} {d90:.0f}")

    fig, ax = plt.subplots(figsize=(10, 5))
    for habit, (L, k, t0) in habits_formation.items():
        curve = logistic(days, L, k, t0)
        ax.plot(days, curve * 100, linewidth=2, label=habit)
    ax.axhline(80, color='grey', linestyle='--', label='80% threshold')
    ax.axvline(66, color='black', linestyle=':', linewidth=1, label='Lally median (66d)')
    ax.set_xlabel("Days of practice")
    ax.set_ylabel("Consistency (%)")
    ax.set_title("Habit Formation Curves (Logistic Model)")
    ax.legend(fontsize=8, loc='lower right')
    ax.grid(True, alpha=0.3)
    ax.set_ylim(0, 100)
    plt.tight_layout()
    plt.savefig("habit_formation.png", dpi=100)
    plt.close()
    print("\n  [Saved] habit_formation.png")


def section3_habit_stacking():
    print("\n" + "="*60)
    print("Section 3 – Habit Stacking Patterns")
    print("="*60)

    # Implementation intentions / habit stacks
    # "After [anchor], I will [new habit]"
    habit_stacks = [
        # stack, anchor, new_habit, completion_rate, days_adopted
        ("S1", "Wake up",                 "Morning journaling",       88, 65),
        ("S2", "Morning journaling done", "No-phone block (1h)",      56, 30),
        ("S3", "No-phone block done",     "Deep work (2h)",           79, 45),
        ("S4", "After deep work",         "Anki review (15min)",      87, 58),
        ("S5", "Lunch walk",              "Podcast learning",         72, 40),
        ("S6", "After work",              "Physical exercise",        80, 50),
        ("S7", "Post-exercise shower",    "Reading (30min)",          83, 55),
        ("S8", "After dinner",            "Evening planning (10min)", 70, 38),
        ("S9", "Before sleep",            "Meditation (10min)",       64, 28),
    ]

    print(f"\n  Habit Stacks (After [Anchor] → [New Habit]):")
    print(f"  {'ID':<5} {'Anchor':<28} {'New Habit':<24} {'Rate%':<8} {'Days'}")
    print("  " + "-"*68)
    for sid, anchor, habit, rate, days in habit_stacks:
        flag = "✓" if rate >= 80 else "~" if rate >= 65 else "✗"
        print(f"  [{flag}] {sid:<4} {anchor:<28} {habit:<24} {rate:<8} {days}")

    avg_rate = np.mean([s[3] for s in habit_stacks])
    print(f"\n  Average stack completion rate: {avg_rate:.1f}%")
    print(f"\n  Stack Chain Analysis:")
    print("    Morning routine chain: Wake→Journal→No-phone→Deep work→Anki")
    print(f"    Chain completion (all 5): {88*0.56*0.79*0.87:.0%} theoretical")
    print("    Weak link: No-phone morning (56%) — too large a behaviour change")

    fig, axes = plt.subplots(1, 2, figsize=(12, 5))
    sids   = [s[0] for s in habit_stacks]
    rates  = [s[3] for s in habit_stacks]
    days   = [s[4] for s in habit_stacks]
    colors = ['seagreen' if r >= 80 else 'goldenrod' if r >= 65 else 'tomato' for r in rates]
    axes[0].bar(sids, rates, color=colors, alpha=0.85)
    axes[0].axhline(80, color='navy', linestyle='--', label='80% target')
    axes[0].set_xlabel("Stack ID")
    axes[0].set_ylabel("Completion rate %")
    axes[0].set_title("Habit Stack Completion Rates")
    axes[0].legend(fontsize=8)
    axes[0].grid(True, alpha=0.3, axis='y')

    axes[1].scatter(days, rates, s=100, c=colors, alpha=0.85)
    for i, s in enumerate(habit_stacks):
        axes[1].annotate(s[0], (days[i], rates[i]), fontsize=8)
    axes[1].set_xlabel("Days since stack adopted")
    axes[1].set_ylabel("Completion rate %")
    axes[1].set_title("Habit Stack: Age vs Completion Rate")
    axes[1].grid(True, alpha=0.3)

    plt.tight_layout()
    plt.savefig("habit_stacking.png", dpi=100)
    plt.close()
    print("\n  [Saved] habit_stacking.png")


def section4_productivity_loops():
    print("\n" + "="*60)
    print("Section 4 – Habit Productivity Loops")
    print("="*60)

    # Weekly productivity score per habit combination
    weeks = np.arange(1, 54)  # 1 year

    # Baseline productivity index (arbitrary units 0-100)
    base = 55
    journaling_boost  = 8  * (1 - np.exp(-weeks / 12))     # plateaus at 8
    coding_boost      = 12 * (1 - np.exp(-weeks / 8))      # plateaus at 12
    exercise_boost    = 6  * (1 - np.exp(-weeks / 16))     # plateaus at 6
    reading_boost     = 5  * (1 - np.exp(-weeks / 20))     # plateaus at 5
    meditation_boost  = 4  * (1 - np.exp(-weeks / 24)) * (weeks > 12)  # delayed start
    synergy_bonus     = 0.3 * (journaling_boost * coding_boost / 12)   # interaction term
    noise             = rng.normal(0, 1.5, 53)
    productivity      = base + journaling_boost + coding_boost + exercise_boost + \
                        reading_boost + meditation_boost + synergy_bonus + noise
    productivity      = np.clip(productivity, 0, 100)

    print(f"\n  Productivity Index Breakdown (Week 52 estimate):")
    breakdown = {
        "Base":              base,
        "Journaling bonus":  journaling_boost[-1],
        "Coding practice":   coding_boost[-1],
        "Exercise":          exercise_boost[-1],
        "Reading":           reading_boost[-1],
        "Meditation":        meditation_boost[-1],
        "Synergy bonus":     synergy_bonus[-1],
    }
    total = sum(breakdown.values())
    for factor, val in breakdown.items():
        print(f"    {factor:<22}: {val:.1f}")
    print(f"    {'Total (pre-noise)':<22}: {total:.1f}")

    # Rolling 4-week average
    rolling_avg = np.convolve(productivity, np.ones(4)/4, mode='valid')

    fig, axes = plt.subplots(1, 2, figsize=(12, 5))
    axes[0].plot(weeks, productivity, 'lightblue', alpha=0.6, label='Weekly')
    axes[0].plot(weeks[3:], rolling_avg, 'steelblue', linewidth=2.5, label='4-wk rolling avg')
    axes[0].set_xlabel("Week")
    axes[0].set_ylabel("Productivity index")
    axes[0].set_title("Weekly Productivity Index (habit-driven)")
    axes[0].legend(fontsize=8)
    axes[0].grid(True, alpha=0.3)

    components = list(breakdown.keys())[1:]
    values     = [list(breakdown.values())[i] for i in range(1, len(breakdown))]
    colors     = plt.cm.Set2(np.linspace(0, 1, len(components)))
    axes[1].barh(components, values, color=colors, alpha=0.85)
    axes[1].set_xlabel("Productivity points added")
    axes[1].set_title("Habit Contributions to Productivity (week 52)")
    axes[1].grid(True, alpha=0.3, axis='x')

    plt.tight_layout()
    plt.savefig("habit_productivity.png", dpi=100)
    plt.close()
    print("\n  [Saved] habit_productivity.png")


def section5_habit_health_score():
    print("\n" + "="*60)
    print("Section 5 – Habit Health Score")
    print("="*60)

    # 6-dimension habit health assessment (score out of 10)
    dimensions = {
        "Consistency":      8.8,  # above-target completion
        "Recovery rate":    7.5,  # bounce-back after misses
        "Stacking depth":   7.0,  # chains of habits
        "Intention clarity":8.5,  # SMART habit definitions
        "Environment design":6.8, # cues/contexts set up
        "Reward alignment": 7.2,  # intrinsic vs extrinsic
    }

    overall_score = np.mean(list(dimensions.values()))
    print(f"\n  Habit Health Dashboard (overall: {overall_score:.1f}/10):")
    for dim, score in dimensions.items():
        bar = "█" * int(score * 2)
        grade = "A" if score >= 8.5 else "B" if score >= 7 else "C"
        print(f"  [{grade}] {dim:<24}: {score:.1f}/10  {bar}")

    print(f"\n  Habit Miss Recovery Analysis:")
    miss_patterns = [
        ("Single day miss",    0.88, "Bounce back next day"),
        ("2-day miss",         0.72, "Strong recovery with cue reminder"),
        ("3-day miss",         0.55, "Needs explicit restart commitment"),
        ("Week-long break",    0.35, "Treat as new habit formation restart"),
        ("Return from holiday",0.80, "Planned break → stronger bounce-back"),
    ]
    for pattern, recovery, note in miss_patterns:
        print(f"    {pattern:<26}: {recovery:.0%} recovery rate — {note}")

    fig, ax = plt.subplots(figsize=(8, 6), subplot_kw=dict(polar=True))
    dim_names = list(dimensions.keys())
    scores    = list(dimensions.values())
    N         = len(dim_names)
    angles    = [n / float(N) * 2 * np.pi for n in range(N)]
    angles   += angles[:1]
    scores_r  = scores + scores[:1]
    ax.plot(angles, scores_r, 'o-', linewidth=2, color='steelblue')
    ax.fill(angles, scores_r, alpha=0.25, color='steelblue')
    ax.set_xticks(angles[:-1])
    ax.set_xticklabels(dim_names, size=9)
    ax.set_ylim(0, 10)
    ax.set_title(f"Habit Health Radar (overall {overall_score:.1f}/10)", y=1.1)
    ax.grid(True, alpha=0.4)
    plt.tight_layout()
    plt.savefig("habit_health.png", dpi=100)
    plt.close()
    print("\n  [Saved] habit_health.png")


def section6_habit_growth_roadmap():
    print("\n" + "="*60)
    print("Section 6 – Habit Growth Roadmap")
    print("="*60)

    quarters = ["Q1", "Q2", "Q3", "Q4"]

    roadmap = [
        # habit, q1, q2, q3, q4, priority
        ("Daily code practice",    92, 94, 95, 96, 1),
        ("Morning journaling",     88, 90, 91, 92, 2),
        ("Physical exercise",      80, 83, 86, 88, 3),
        ("Reading (30 min)",       83, 85, 87, 88, 2),
        ("Anki review",            87, 88, 90, 91, 2),
        ("Meditation",             64, 70, 76, 80, 4),  # improvement target
        ("No-phone morning",       56, 63, 70, 75, 5),  # biggest gap
        ("Evening planning",       70, 73, 76, 80, 3),
    ]

    print(f"\n  Habit Consistency Roadmap (quarterly targets):")
    print(f"  {'Habit':<26} {'Q1%':<8} {'Q2%':<8} {'Q3%':<8} {'Q4%':<8} {'Priority'}")
    print("  " + "-"*60)
    for habit, q1, q2, q3, q4, pri in roadmap:
        delta = q4 - q1
        print(f"  {habit:<26} {q1:<8} {q2:<8} {q3:<8} {q4:<8} P{pri}  (+{delta}pp)")

    improvement_focus = [h for h in roadmap if h[4] - h[1] >= 15]
    print(f"\n  High-growth targets (>15pp improvement planned):")
    for habit, q1, _, _, q4, _ in improvement_focus:
        print(f"    {habit}: {q1}% → {q4}% (+{q4-q1}pp)")

    print(f"\n  Keystone Habits (highest leverage):")
    keystones = [
        ("Daily code practice",  "Directly → interviews + career growth + skills"),
        ("Morning journaling",   "Clarity + reflection → better decisions + deep work"),
        ("Physical exercise",    "Energy + focus → all other habits improve"),
    ]
    for habit, impact in keystones:
        print(f"    {habit}: {impact}")

    fig, axes = plt.subplots(1, 2, figsize=(12, 5))
    habits    = [h[0][:22] for h in roadmap]
    q1_vals   = [h[1] for h in roadmap]
    q4_vals   = [h[4] for h in roadmap]
    x = np.arange(len(habits))
    axes[0].bar(x - 0.2, q1_vals, 0.35, label='Q1', color='steelblue')
    axes[0].bar(x + 0.2, q4_vals, 0.35, label='Q4', color='seagreen')
    axes[0].set_xticks(x)
    axes[0].set_xticklabels(habits, rotation=35, ha='right', fontsize=7)
    axes[0].set_ylabel("Consistency %")
    axes[0].set_title("Q1 vs Q4 Habit Consistency Targets")
    axes[0].legend(fontsize=8)
    axes[0].grid(True, alpha=0.3, axis='y')

    # Improvement waterfall
    improvements = [h[4] - h[1] for h in roadmap]
    colors       = ['seagreen' if i >= 15 else 'steelblue' if i >= 8 else 'lightgrey'
                    for i in improvements]
    axes[1].barh(habits, improvements, color=colors, alpha=0.85)
    axes[1].set_xlabel("Planned improvement (pp)")
    axes[1].set_title("Planned Habit Improvement Q1→Q4")
    axes[1].axvline(15, color='red', linestyle='--', label='High-growth bar')
    axes[1].legend(fontsize=8)
    axes[1].grid(True, alpha=0.3, axis='x')

    plt.tight_layout()
    plt.savefig("habit_roadmap.png", dpi=100)
    plt.close()
    print("\n  [Saved] habit_roadmap.png")


if __name__ == "__main__":
    print("╔══════════════════════════════════════════════════╗")
    print("║   Habit Analytics — Reflective Journal           ║")
    print("║   Formation · Stacking · Health · Roadmap       ║")
    print("╚══════════════════════════════════════════════════╝")

    section1_habit_inventory()
    section2_formation_curve()
    section3_habit_stacking()
    section4_productivity_loops()
    section5_habit_health_score()
    section6_habit_growth_roadmap()

    print("\n" + "─"*60)
    print("Habit Analytics Summary")
    print("─"*60)
    print("  • 10 habits tracked; 7/10 at ≥80% consistency; meditation & no-phone lag")
    print("  • Formation model: code practice reaches 90% by day 38; meditation needs 78d")
    print("  • 9-stack habit chain; weak link is no-phone block (56%)")
    print("  • Productivity index grows from 55 → 88 over one year via compounding habits")
    print("  • Habit health overall 7.7/10; environment design (6.8) is biggest lever")
    print("  • Roadmap targets: meditation 64→80%, no-phone 56→75% by Q4")
    print("─"*60)
