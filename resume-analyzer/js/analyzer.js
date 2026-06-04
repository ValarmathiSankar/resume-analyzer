/**
 * AI-style resume analysis engine (client-side heuristics + skill matching)
 */
const ResumeAnalyzer = {
  normalize(text) {
    return text.toLowerCase().replace(/\s+/g, " ");
  },

  findSkillsInText(text, skillList) {
    const normalized = this.normalize(text);
    const found = [];
    for (const skill of skillList) {
      const pattern = new RegExp(
        "\\b" + skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+") + "\\b",
        "i"
      );
      if (pattern.test(normalized)) found.push(skill);
    }
    return found;
  },

  detectSections(text) {
    const normalized = this.normalize(text);
    const sections = {};
    for (const [name, pattern] of Object.entries(SkillsDB.sectionPatterns)) {
      sections[name] = pattern.test(normalized);
    }
    return sections;
  },

  countActionVerbs(text) {
    const normalized = this.normalize(text);
    return SkillsDB.actionVerbs.filter((v) => normalized.includes(v)).length;
  },

  countWeakPhrases(text) {
    const normalized = this.normalize(text);
    return SkillsDB.weakPhrases.filter((p) => normalized.includes(p)).length;
  },

  countMetrics(text) {
    const matches = text.match(SkillsDB.metricsPattern);
    return matches ? matches.length : 0;
  },

  hasEmail(text) {
    return /[\w.-]+@[\w.-]+\.\w+/.test(text);
  },

  hasPhone(text) {
    return /(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/.test(text);
  },

  hasLinkedIn(text) {
    return /linkedin\.com/i.test(text);
  },

  calculateScore(metrics) {
    let score = 45;
    score += Math.min(metrics.skillsFound * 3, 18);
    score += metrics.sectionCount * 4;
    score += Math.min(metrics.actionVerbs * 2, 12);
    score += Math.min(metrics.metrics * 4, 16);
    if (metrics.hasContact) score += 5;
    if (metrics.hasLinkedIn) score += 3;
    if (metrics.wordCount >= 250 && metrics.wordCount <= 900) score += 5;
    score -= metrics.weakPhrases * 3;
    if (metrics.roleFit >= 0.6) score += 8;
    else if (metrics.roleFit >= 0.4) score += 4;
    return Math.max(0, Math.min(100, Math.round(score)));
  },

  analyze(text, roleKey = "general") {
    const role = SkillsDB.roles[roleKey] || SkillsDB.roles.general;
    const allRoleSkills = [...new Set([...role.required, ...role.preferred])];
    const skillsFound = this.findSkillsInText(text, SkillsDB.allSkills);
    const roleSkillsFound = this.findSkillsInText(text, allRoleSkills);
    const requiredFound = this.findSkillsInText(text, role.required);
    const preferredFound = this.findSkillsInText(text, role.preferred);

    const missingRequired = role.required.filter(
      (s) => !requiredFound.some((f) => f.toLowerCase() === s.toLowerCase())
    );
    const missingPreferred = role.preferred.filter(
      (s) =>
        !preferredFound.some((f) => f.toLowerCase() === s.toLowerCase()) &&
        !missingRequired.some((m) => m.toLowerCase() === s.toLowerCase())
    );
    const missingSkills = [...missingRequired, ...missingPreferred.slice(0, 6)];

    const sections = this.detectSections(text);
    const sectionCount = Object.values(sections).filter(Boolean).length;
    const actionVerbs = this.countActionVerbs(text);
    const weakPhrases = this.countWeakPhrases(text);
    const metrics = this.countMetrics(text);
    const wordCount = text.split(/\s+/).filter(Boolean).length;

    const roleFit =
      allRoleSkills.length > 0 ? roleSkillsFound.length / allRoleSkills.length : 0.5;

    const scoreMetrics = {
      skillsFound: skillsFound.length,
      sectionCount,
      actionVerbs,
      metrics,
      hasContact: this.hasEmail(text) || this.hasPhone(text),
      hasLinkedIn: this.hasLinkedIn(text),
      wordCount,
      weakPhrases,
      roleFit
    };

    const score = this.calculateScore(scoreMetrics);

    const strengths = this.buildStrengths({
      skillsFound,
      roleSkillsFound,
      sections,
      actionVerbs,
      metrics,
      text,
      role,
      wordCount,
      scoreMetrics
    });

    const suggestions = this.buildSuggestions({
      sections,
      actionVerbs,
      weakPhrases,
      metrics,
      missingSkills,
      wordCount,
      text,
      role,
      skillsFound
    });

    return {
      score,
      roleLabel: role.label,
      wordCount,
      skillsFound,
      missingSkills: missingSkills.slice(0, 10),
      strengths,
      suggestions,
      stats: {
        skillsCount: skillsFound.length,
        roleFitPercent: Math.round(roleFit * 100),
        sectionsPresent: sectionCount
      }
    };
  },

  buildStrengths(ctx) {
    const items = [];

    if (ctx.skillsFound.length >= 8) {
      items.push(
        `Strong technical breadth — ${ctx.skillsFound.length} relevant skills detected across your resume.`
      );
    } else if (ctx.skillsFound.length >= 4) {
      items.push(
        `Solid skill foundation with ${ctx.skillsFound.length} industry-relevant competencies listed.`
      );
    }

    if (ctx.roleSkillsFound.length >= 3) {
      items.push(
        `Good alignment with ${ctx.role.label} expectations (${ctx.roleSkillsFound.length} role-specific skills found).`
      );
    }

    if (ctx.sections.experience && ctx.sections.education) {
      items.push("Clear structure with both experience and education sections — recruiters scan these first.");
    }

    if (ctx.sections.skills) {
      items.push("Dedicated skills section makes ATS parsing and recruiter skimming easier.");
    }

    if (ctx.actionVerbs >= 5) {
      items.push(
        `Impact-oriented language — ${ctx.actionVerbs} strong action verbs (led, built, delivered, etc.).`
      );
    }

    if (ctx.metrics >= 3) {
      items.push(
        `Quantified achievements stand out — ${ctx.metrics} metrics/numbers help prove impact.`
      );
    } else if (ctx.metrics >= 1) {
      items.push("Includes measurable results — adding more numbers will strengthen credibility.");
    }

    if (ctx.scoreMetrics.hasLinkedIn) {
      items.push("LinkedIn profile linked — improves cross-platform discoverability.");
    }

    if (ctx.scoreMetrics.hasContact) {
      items.push("Contact information present — lowers friction for recruiter outreach.");
    }

    if (ctx.sections.projects) {
      items.push("Projects section showcases hands-on work beyond employment history.");
    }

    if (ctx.sections.certifications) {
      items.push("Certifications listed — signals continued learning and credibility.");
    }

    if (items.length === 0) {
      items.push("Resume provides a baseline foundation — targeted edits below will sharpen your profile.");
    }

    return items.slice(0, 6);
  },

  buildSuggestions(ctx) {
    const list = [];

    if (!ctx.sections.summary) {
      list.push({
        priority: "high",
        title: "Add a professional summary",
        detail:
          "Open with 2–3 lines highlighting your role, years of experience, top skills, and biggest win. Recruiters spend ~6 seconds on the first scan."
      });
    }

    if (ctx.missingSkills.length > 0 && ctx.role.label !== "General") {
      const top = ctx.missingSkills.slice(0, 4).join(", ");
      list.push({
        priority: "high",
        title: "Close skill gaps for your target role",
        detail: `Consider adding experience or projects involving: ${top}. Only list skills you can discuss in an interview.`
      });
    }

    if (ctx.metrics < 2) {
      list.push({
        priority: "high",
        title: "Quantify your impact",
        detail:
          'Add numbers: "Increased revenue 20%", "Reduced load time 40%", "Managed team of 5". Metrics differentiate you from generic bullet points.'
      });
    }

    if (ctx.weakPhrases > 0) {
      list.push({
        priority: "medium",
        title: "Replace passive phrasing",
        detail:
          'Swap "responsible for" and "helped with" for action verbs: Led, Built, Delivered, Optimized, Spearheaded.'
      });
    }

    if (ctx.actionVerbs < 4) {
      list.push({
        priority: "medium",
        title: "Use more action verbs",
        detail:
          "Start each bullet with a strong verb. Aim for 5+ distinct verbs across the document to convey ownership and results."
      });
    }

    if (!ctx.sections.skills && ctx.skillsFound.length > 0) {
      list.push({
        priority: "medium",
        title: "Create a dedicated skills section",
        detail:
          "Group technical and soft skills in a scannable block. ATS systems and recruiters look for keyword-dense skill lists."
      });
    }

    if (ctx.wordCount < 200) {
      list.push({
        priority: "medium",
        title: "Expand content depth",
        detail:
          "Resume appears short. Add bullet points under each role with context, actions, and outcomes (ideally 3–5 bullets per position)."
      });
    } else if (ctx.wordCount > 1000) {
      list.push({
        priority: "low",
        title: "Trim for concision",
        detail:
          "Consider a 1-page format (or 2 for 10+ years). Remove outdated roles and focus on the last 10–15 years."
      });
    }

    if (!ctx.sections.projects && ctx.role.label.includes("Software")) {
      list.push({
        priority: "medium",
        title: "Add a projects section",
        detail:
          "Include 2–3 projects with tech stack, your role, and a measurable outcome — especially valuable for junior or career-switch candidates."
      });
    }

    if (!/[\w.-]+@[\w.-]+\.\w+/.test(ctx.text)) {
      list.push({
        priority: "high",
        title: "Include email address",
        detail: "Ensure a professional email is visible at the top of your resume."
      });
    }

    if (!ctx.sections.certifications && ctx.role.label.includes("Data")) {
      list.push({
        priority: "low",
        title: "Highlight certifications",
        detail:
          "Consider listing relevant certs (AWS, Google Data Analytics, etc.) if you have them — they reinforce specialized knowledge."
      });
    }

    if (list.length < 3) {
      list.push({
        priority: "low",
        title: "Tailor per job posting",
        detail:
          "Mirror keywords from each job description in your skills and bullet points — improves ATS match rates without keyword stuffing."
      });
    }

    const order = { high: 0, medium: 1, low: 2 };
    return list.sort((a, b) => order[a.priority] - order[b.priority]).slice(0, 7);
  }
};
