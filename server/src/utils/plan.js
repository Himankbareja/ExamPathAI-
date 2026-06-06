const slug = (value) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 60);

const searchUrl = (base, query) => `${base}${encodeURIComponent(query)}`;

const defaultResources = (title) => [
  {
    label: `YouTube search: ${title}`,
    type: "YouTube",
    url: searchUrl("https://www.youtube.com/results?search_query=", title)
  },
  {
    label: `Article search: ${title}`,
    type: "Article",
    url: searchUrl("https://www.google.com/search?q=", `${title} tutorial article`)
  }
];

export const topicLabel = (item) => {
  if (typeof item === "string") return item;
  return item?.title || item?.topic || item?.name || "Study item";
};

export const normalizePlan = (plan = []) => {
  return plan.map((day, dayIndex) => ({
    date: day.date,
    focus: day.focus || "",
    topics: (day.topics || []).map((item, itemIndex) => {
      const title = topicLabel(item);
      const resources = Array.isArray(item.resources) && item.resources.length ? item.resources : defaultResources(title);

      return {
        id: item.id || `${day.date}-${dayIndex}-${itemIndex}-${slug(title)}`,
        title,
        parentTopic: item.parentTopic || item.topic || "",
        confidence: item.confidence || "Medium",
        studyGoal: item.studyGoal || item.goal || "",
        tasks: Array.isArray(item.tasks) && item.tasks.length ? item.tasks : [`Study ${title}`, `Practice questions from ${title}`],
        resources,
        estimatedMinutes: Number(item.estimatedMinutes || item.minutes || 45)
      };
    })
  }));
};
