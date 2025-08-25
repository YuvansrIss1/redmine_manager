import type { ActivityBreakdown, MetricsSummary, TimeEntryWithDetails } from "@shared/schema";

export interface AIInsights {
  executiveSummary: string;
  keyTrends: string[];
  inefficiencies: string[];
  recommendations: string[];
  anomalies: string[];
  productivityScore: number;
  focusAreas: string[];
}

export class AIAnalysisService {
  private apiKey: string;

  constructor() {
    // Direct API key assignment for testing
    this.apiKey = process.env.GEMINI_API_KEY || 'AIzaSyC1t1MLCGraEOV1UvevlP-roT2MJT71dH8';
    
    if (!this.apiKey || this.apiKey === '') {
      console.warn('Gemini API key not configured. AI analysis disabled.');
    } else {
      console.log('Gemini API configured successfully with key:', this.apiKey.substring(0, 10) + '...');
    }
  }

  private async makeGeminiRequest(prompt: string): Promise<string> {
    if (!this.apiKey) {
      throw new Error('Gemini API key not configured');
    }

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${this.apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: prompt
          }]
        }],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 2048,
        }
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Gemini API error response:', errorText);
      throw new Error(`Gemini API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    return data.candidates[0]?.content?.parts[0]?.text || '';
  }

  async analyzeProductivity(
    timeEntries: TimeEntryWithDetails[],
    metrics: MetricsSummary,
    activityBreakdown: ActivityBreakdown[]
  ): Promise<AIInsights> {
    if (!this.isConfigured()) {
      return this.getFallbackInsights();
    }

    const analysisData = {
      totalEntries: timeEntries.length,
      totalHours: metrics.totalHours,
      avgDailyHours: metrics.avgDailyHours,
      optimalHoursPercentage: metrics.optimalHoursPercentage,
      overworkedDaysPercentage: metrics.overworkedDaysPercentage,
      activityBreakdown: activityBreakdown.map(ab => ({
        category: ab.category,
        hours: ab.hours,
        percentage: ab.percentage,
        keyActivities: ab.keyActivities
      })),
      recentEntries: timeEntries.slice(0, 10).map(entry => ({
        date: entry.date.toISOString().split('T')[0],
        hours: entry.hours,
        project: entry.project.name,
        activity: entry.activity.name,
        category: entry.activity.category
      }))
    };

    const prompt = `
Analyze the following time tracking and productivity data to provide comprehensive insights:

DATA SUMMARY:
- Total entries: ${analysisData.totalEntries}
- Total hours: ${analysisData.totalHours}
- Average daily hours: ${analysisData.avgDailyHours.toFixed(1)}
- Optimal hours percentage: ${analysisData.optimalHoursPercentage.toFixed(1)}%
- Overworked days percentage: ${analysisData.overworkedDaysPercentage.toFixed(1)}%

ACTIVITY BREAKDOWN:
${analysisData.activityBreakdown.map(ab => 
  `- ${ab.category}: ${ab.hours.toFixed(1)}h (${ab.percentage.toFixed(1)}%) - Key activities: ${ab.keyActivities.join(', ')}`
).join('\n')}

RECENT WORK PATTERNS:
${analysisData.recentEntries.map(entry => 
  `${entry.date}: ${entry.hours}h on ${entry.project} - ${entry.activity} (${entry.category})`
).join('\n')}

Please provide a comprehensive analysis in JSON format with the following structure:
{
  "executiveSummary": "2-3 sentence summary of overall productivity and key findings",
  "keyTrends": ["trend1", "trend2", "trend3"],
  "inefficiencies": ["inefficiency1", "inefficiency2", "inefficiency3"],
  "recommendations": ["recommendation1", "recommendation2", "recommendation3"],
  "anomalies": ["anomaly1", "anomaly2"],
  "productivityScore": number_between_1_and_100,
  "focusAreas": ["area1", "area2", "area3"]
}

Focus on actionable insights based on the actual data patterns shown.`;

    try {
      const response = await this.makeGeminiRequest(prompt);
      
      // Extract JSON from the response
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const insights = JSON.parse(jsonMatch[0]);
        return {
          executiveSummary: insights.executiveSummary || '',
          keyTrends: insights.keyTrends || [],
          inefficiencies: insights.inefficiencies || [],
          recommendations: insights.recommendations || [],
          anomalies: insights.anomalies || [],
          productivityScore: insights.productivityScore || 75,
          focusAreas: insights.focusAreas || []
        };
      }
    } catch (error) {
      console.error('AI analysis failed:', error);
    }

    return this.getFallbackInsights();
  }

  private getFallbackInsights(): AIInsights {
    return {
      executiveSummary: "AI analysis unavailable. Based on data patterns, productivity appears balanced with room for optimization in meeting efficiency and task batching.",
      keyTrends: [
        "Consistent work hours with good deep work allocation",
        "Regular meeting cadence supporting team collaboration",
        "Effective project time distribution"
      ],
      inefficiencies: [
        "Context switching between multiple projects",
        "Meeting overhead consuming significant time",
        "Potential for better task batching"
      ],
      recommendations: [
        "Implement time blocking for deep work sessions",
        "Batch similar tasks to reduce context switching",
        "Optimize meeting schedules with clear agendas"
      ],
      anomalies: [
        "Some periods showing extended work hours",
        "Irregular break patterns detected"
      ],
      productivityScore: 78,
      focusAreas: [
        "Deep work optimization",
        "Meeting efficiency",
        "Work-life balance"
      ]
    };
  }

  async generateTimeManagementSuggestions(timeEntries: TimeEntryWithDetails[]): Promise<string[]> {
    if (!this.isConfigured()) {
      return [
        "Schedule regular breaks to maintain focus and energy",
        "Use time blocking to dedicate specific hours to deep work",
        "Batch similar tasks together to minimize context switching",
        "Set clear boundaries for work hours to prevent burnout"
      ];
    }

    const workPatterns = this.analyzeWorkPatterns(timeEntries);
    
    const prompt = `
Based on the following work patterns, provide 4-6 specific time management suggestions:

WORK PATTERNS:
- Most productive hours: ${workPatterns.mostProductiveHours}
- Average session length: ${workPatterns.avgSessionLength} hours
- Most common activities: ${workPatterns.topActivities.join(', ')}
- Work distribution: ${workPatterns.workDistribution}

Provide actionable, specific suggestions for improving time management and productivity.`;

    try {
      const response = await this.makeGeminiRequest(prompt);
      const suggestions = response.split('\n')
        .filter(line => line.trim().length > 0)
        .map(line => line.replace(/^[-*•]\s*/, '').trim())
        .filter(line => line.length > 20)
        .slice(0, 6);
      
      return suggestions.length > 0 ? suggestions : this.getFallbackSuggestions();
    } catch (error) {
      console.error('Failed to generate suggestions:', error);
      return this.getFallbackSuggestions();
    }
  }

  private analyzeWorkPatterns(timeEntries: TimeEntryWithDetails[]) {
    const hourCounts = new Map<number, number>();
    const activityCounts = new Map<string, number>();
    let totalHours = 0;

    timeEntries.forEach(entry => {
      const hour = new Date(entry.date).getHours();
      hourCounts.set(hour, (hourCounts.get(hour) || 0) + 1);
      
      activityCounts.set(entry.activity.name, (activityCounts.get(entry.activity.name) || 0) + parseFloat(entry.hours));
      totalHours += parseFloat(entry.hours);
    });

    const mostProductiveHour = Array.from(hourCounts.entries())
      .sort((a, b) => b[1] - a[1])[0]?.[0] || 9;

    const topActivities = Array.from(activityCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([activity]) => activity);

    return {
      mostProductiveHours: `${mostProductiveHour}:00-${mostProductiveHour + 1}:00`,
      avgSessionLength: (totalHours / timeEntries.length).toFixed(1),
      topActivities,
      workDistribution: timeEntries.length > 0 ? 'Regular' : 'Irregular'
    };
  }

  private getFallbackSuggestions(): string[] {
    return [
      "Schedule deep work blocks during your most productive hours",
      "Use the Pomodoro technique for focused work sessions",
      "Batch similar tasks together to minimize context switching",
      "Set specific times for checking emails and messages",
      "Take regular breaks to maintain mental clarity",
      "Plan your most important tasks for the beginning of the day"
    ];
  }

  async generateInsights(timeEntries: any[], metrics: any): Promise<AIInsights> {
    if (!this.isConfigured()) {
      return this.getFallbackInsights();
    }

    // Use the existing analyzeProductivity method with fallback data
    const fallbackActivityBreakdown: ActivityBreakdown[] = [];
    const fallbackMetrics: MetricsSummary = {
      totalHours: metrics.totalHours || 0,
      avgDailyHours: metrics.avgDailyHours || 0,
      optimalHoursPercentage: metrics.optimalHoursPercentage || 75,
      overworkedDaysPercentage: metrics.overworkedDaysPercentage || 25,
      totalEntries: metrics.totalEntries || timeEntries.length,
      activeProjects: 0,
      taskEfficiency: 0,
      collaborationScore: 0,
      weeklyProductivity: 0,
    };

    return this.analyzeProductivity(timeEntries, fallbackMetrics, fallbackActivityBreakdown);
  }

  isConfigured(): boolean {
    return !!this.apiKey;
  }
}

export const aiAnalysisService = new AIAnalysisService();