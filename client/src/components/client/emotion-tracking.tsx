import { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { useI18n } from "@/lib/i18n";
import { 
  Smile, 
  Frown, 
  Meh, 
  Heart, 
  Brain, 
  Activity,
  TrendingUp,
  TrendingDown,
  Calendar,
  Clock
} from "lucide-react";

// Emotion types with visual representations
const emotionConfig = {
  very_happy: { icon: "😊", color: "bg-green-500", label: "Very Happy" },
  happy: { icon: "🙂", color: "bg-green-400", label: "Happy" },
  neutral: { icon: "😐", color: "bg-gray-400", label: "Neutral" },
  sad: { icon: "🙁", color: "bg-orange-400", label: "Sad" },
  very_sad: { icon: "😢", color: "bg-red-400", label: "Very Sad" },
  anxious: { icon: "😰", color: "bg-yellow-500", label: "Anxious" },
  stressed: { icon: "😤", color: "bg-red-500", label: "Stressed" },
  calm: { icon: "😌", color: "bg-blue-400", label: "Calm" },
  energetic: { icon: "⚡", color: "bg-purple-500", label: "Energetic" },
  tired: { icon: "😴", color: "bg-gray-500", label: "Tired" }
};

interface EmotionTrackingProps {
  clientId: string;
  onEmotionSubmit?: (emotion: any) => void;
}

export function EmotionTracking({ clientId, onEmotionSubmit }: EmotionTrackingProps) {
  const { t } = useI18n();
  const [selectedEmotion, setSelectedEmotion] = useState<string>("");
  const [intensity, setIntensity] = useState([5]);
  const [notes, setNotes] = useState("");
  const [triggers, setTriggers] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Common trigger options
  const commonTriggers = [
    "Physical pain",
    "Medication side effects", 
    "Family concerns",
    "Health worry",
    "Care visit",
    "Financial stress",
    "Social isolation",
    "Weather",
    "Sleep issues",
    "Daily routine"
  ];

  const handleEmotionSelect = (emotion: string) => {
    setSelectedEmotion(emotion);
  };

  const toggleTrigger = (trigger: string) => {
    setTriggers(prev => 
      prev.includes(trigger) 
        ? prev.filter(t => t !== trigger)
        : [...prev, trigger]
    );
  };

  const determineSentiment = (emotion: string): string => {
    const positiveMoods = ["very_happy", "happy", "calm", "energetic"];
    const negativeMoods = ["very_sad", "sad", "anxious", "stressed"];
    
    if (positiveMoods.includes(emotion)) return "positive";
    if (negativeMoods.includes(emotion)) return "negative";
    return "neutral";
  };

  const handleSubmit = async () => {
    if (!selectedEmotion) return;
    
    setIsSubmitting(true);
    
    const emotionEntry = {
      clientId,
      emotion: selectedEmotion,
      sentiment: determineSentiment(selectedEmotion),
      intensity: intensity[0],
      notes: notes.trim() || null,
      triggers: triggers.length > 0 ? triggers : null,
      context: "daily_checkin",
      recordedBy: clientId // Self-reported
    };

    try {
      // Here you would typically submit to your API
      console.log("Submitting emotion entry:", emotionEntry);
      
      if (onEmotionSubmit) {
        onEmotionSubmit(emotionEntry);
      }

      // Reset form
      setSelectedEmotion("");
      setIntensity([5]);
      setNotes("");
      setTriggers([]);
      
      // Show success message
      // toast.success("Emotion recorded successfully!");
      
    } catch (error) {
      console.error("Error submitting emotion:", error);
      // toast.error("Failed to record emotion");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Heart className="w-5 h-5 text-red-500" />
          {t('emotionCheckIn')}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Emotion Selection */}
        <div>
          <h3 className="font-medium mb-3">{t('howAreYouFeeling')}</h3>
          <div className="grid grid-cols-5 gap-2">
            {Object.entries(emotionConfig).map(([emotion, config]) => (
              <Button
                key={emotion}
                variant={selectedEmotion === emotion ? "default" : "outline"}
                className={`flex flex-col items-center p-3 h-auto space-y-1 ${
                  selectedEmotion === emotion ? config.color + " text-white" : ""
                }`}
                onClick={() => handleEmotionSelect(emotion)}
              >
                <span className="text-2xl">{config.icon}</span>
                <span className="text-xs">{t(emotion) || config.label}</span>
              </Button>
            ))}
          </div>
        </div>

        {/* Intensity Slider */}
        {selectedEmotion && (
          <div>
            <h3 className="font-medium mb-3">
              {t('emotionIntensity')} ({intensity[0]}/10)
            </h3>
            <Slider
              value={intensity}
              onValueChange={setIntensity}
              max={10}
              min={1}
              step={1}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>{t('mild')}</span>
              <span>{t('intense')}</span>
            </div>
          </div>
        )}

        {/* Trigger Selection */}
        {selectedEmotion && (
          <div>
            <h3 className="font-medium mb-3">{t('whatTriggeredThis')}</h3>
            <div className="flex flex-wrap gap-2">
              {commonTriggers.map((trigger) => (
                <Badge
                  key={trigger}
                  variant={triggers.includes(trigger) ? "default" : "outline"}
                  className="cursor-pointer"
                  onClick={() => toggleTrigger(trigger)}
                >
                  {t(trigger.toLowerCase().replace(/ /g, '_')) || trigger}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Notes */}
        {selectedEmotion && (
          <div>
            <h3 className="font-medium mb-3">{t('additionalNotes')}</h3>
            <Textarea
              placeholder={t('shareMoreAboutFeelings')}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
            />
          </div>
        )}

        {/* Submit Button */}
        {selectedEmotion && (
          <Button 
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="w-full"
          >
            {isSubmitting ? t('recording') : t('recordEmotion')}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

export default EmotionTracking;