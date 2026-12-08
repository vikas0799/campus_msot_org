import { NotFoundError, scopeFor, type AuthenticatedViewer } from "@campus-msot/core/authz";
import { getOssDetail } from "@campus-msot/core/oss";
import { listProducts } from "@campus-msot/core/products";
import { getActiveScoringConfig } from "@campus-msot/core/scoring";

import { loadProgrammingPage } from "./programming-page";
import { DAY, nextCategory, prActivity } from "./student-home-data";
import { loadOpportunityList } from "./student-opportunities";

import type { StudentBentoData } from "@/components/home/student-bento";
import type { StudentReadinessView } from "@campus-msot/core/scoring";

/** Everything the home-page overview shows, from existing scoped reads. */
export async function loadStudentBento(
  viewer: AuthenticatedViewer,
  readiness: StudentReadinessView,
  now = new Date(),
): Promise<StudentBentoData> {
  const productScope = await scopeFor(viewer, "products", "read", { studentContext: true });
  const ossScope = await scopeFor(viewer, "open_source", "read");
  const [leetcode, opportunities, products, config] = await Promise.all([
    loadProgrammingPage(viewer, "leetcode", {}),
    loadOpportunityList(viewer, {}),
    listProducts(productScope, { mine: true }),
    readiness.score ? getActiveScoringConfig() : null,
  ]);
  const own = leetcode.ownRow;
  const oss = await getOssDetail(ossScope, own.studentId).catch((error: unknown) => {
    if (error instanceof NotFoundError) return null;
    throw error;
  });
  const next = opportunities.data.rows.find((row) => row.opportunity.deadlineAt)?.opportunity;
  const score = readiness.score;
  return {
    readiness: score
      ? {
          total: score.total,
          category: score.category,
          next: config ? nextCategory(score.total, config.config.thresholds) : null,
        }
      : null,
    leetcode: {
      linked: own.accountId !== null,
      rank: own.rank,
      scopeCount: leetcode.scopeCount,
      streak: own.streakCurrent,
      contests: own.contestsCount,
    },
    github: {
      linked: Boolean(oss?.account),
      ...prActivity(oss?.prs.map((row) => row.pr.ghCreatedAt) ?? [], now),
    },
    deadline:
      next?.deadlineAt != null
        ? {
            id: next.id,
            title: next.title,
            organiser: next.organiser,
            deadlineAt: next.deadlineAt,
            daysLeft: Math.max(0, Math.ceil((next.deadlineAt.getTime() - now.getTime()) / DAY)),
          }
        : null,
    products: products.length,
  };
}
