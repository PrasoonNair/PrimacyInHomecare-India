package com.primacy.reynolddemo1.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.experimental.SuperBuilder;
import org.hibernate.annotations.JdbcType;
import org.hibernate.type.descriptor.jdbc.VarcharJdbcType;

import java.util.List;
import java.util.UUID;

/**
 * Emotion entry entity for sentiment analysis and emotional tracking.
 * Records daily mood, intensity, triggers, and contextual information.
 * 
 * @author Primacy In-Home Care
 * @since 1.0.0
 */
@Entity
@Table(name = "emotion_entries", indexes = {
    @Index(name = "idx_emotion_client_id", columnList = "client_id"),
    @Index(name = "idx_emotion_date", columnList = "created_at"),
    @Index(name = "idx_emotion_type", columnList = "emotion"),
    @Index(name = "idx_emotion_sentiment", columnList = "sentiment")
})
@Data
@SuperBuilder
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(callSuper = true)
public class EmotionEntry extends BaseEntity {

    /**
     * Emotion type enumeration.
     */
    public enum Emotion {
        VERY_HAPPY("very_happy"),
        HAPPY("happy"),
        NEUTRAL("neutral"),
        SAD("sad"),
        VERY_SAD("very_sad"),
        ANXIOUS("anxious"),
        STRESSED("stressed"),
        CALM("calm"),
        ENERGETIC("energetic"),
        TIRED("tired");

        private final String value;

        Emotion(String value) {
            this.value = value;
        }

        public String getValue() {
            return value;
        }
    }

    /**
     * Sentiment enumeration for overall analysis.
     */
    public enum Sentiment {
        POSITIVE("positive"),
        NEUTRAL("neutral"),
        NEGATIVE("negative");

        private final String value;

        Sentiment(String value) {
            this.value = value;
        }

        public String getValue() {
            return value;
        }
    }

    /**
     * Context enumeration for tracking source.
     */
    public enum Context {
        DAILY_CHECKIN("daily_checkin"),
        POST_VISIT("post_visit"),
        SELF_REPORT("self_report"),
        FAMILY_REPORT("family_report");

        private final String value;

        Context(String value) {
            this.value = value;
        }

        public String getValue() {
            return value;
        }
    }

    @Column(name = "client_id", nullable = false)
    private UUID clientId;

    @Enumerated(EnumType.STRING)
    @Column(name = "emotion", nullable = false)
    @JdbcType(VarcharJdbcType.class)
    private Emotion emotion;

    @Enumerated(EnumType.STRING)
    @Column(name = "sentiment", nullable = false)
    @JdbcType(VarcharJdbcType.class)
    private Sentiment sentiment;

    @Column(name = "intensity", nullable = false)
    private Integer intensity = 5; // 1-10 scale

    @Column(name = "notes", columnDefinition = "TEXT")
    private String notes;

    @ElementCollection
    @CollectionTable(name = "emotion_triggers", joinColumns = @JoinColumn(name = "emotion_entry_id"))
    @Column(name = "trigger")
    private List<String> triggers;

    @Enumerated(EnumType.STRING)
    @Column(name = "context")
    @JdbcType(VarcharJdbcType.class)
    private Context context;

    @Column(name = "recorded_by")
    private UUID recordedBy;

    // Relationships
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "client_id", insertable = false, updatable = false)
    private Client client;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "recorded_by", insertable = false, updatable = false)
    private User recordedByUser;

    /**
     * Check if emotion indicates positive mood.
     * 
     * @return true if emotion is positive
     */
    public boolean isPositiveEmotion() {
        return emotion == Emotion.VERY_HAPPY || 
               emotion == Emotion.HAPPY || 
               emotion == Emotion.CALM || 
               emotion == Emotion.ENERGETIC;
    }

    /**
     * Check if emotion indicates negative mood.
     * 
     * @return true if emotion is negative
     */
    public boolean isNegativeEmotion() {
        return emotion == Emotion.VERY_SAD || 
               emotion == Emotion.SAD || 
               emotion == Emotion.ANXIOUS || 
               emotion == Emotion.STRESSED;
    }

    /**
     * Get intensity level description.
     * 
     * @return human-readable intensity description
     */
    public String getIntensityDescription() {
        if (intensity <= 2) {
            return "Very Low";
        } else if (intensity <= 4) {
            return "Low";
        } else if (intensity <= 6) {
            return "Moderate";
        } else if (intensity <= 8) {
            return "High";
        } else {
            return "Very High";
        }
    }

    /**
     * Get emoji representation of emotion.
     * 
     * @return emoji string
     */
    public String getEmoji() {
        return switch (emotion) {
            case VERY_HAPPY -> "😄";
            case HAPPY -> "😊";
            case NEUTRAL -> "😐";
            case SAD -> "😢";
            case VERY_SAD -> "😭";
            case ANXIOUS -> "😰";
            case STRESSED -> "😫";
            case CALM -> "😌";
            case ENERGETIC -> "⚡";
            case TIRED -> "😴";
        };
    }
}