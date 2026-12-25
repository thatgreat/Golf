import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { PASS_SCORE, quizzes } from '../content/quizzes';
import { useProgress } from '../lib/progress';
import { colors, radius } from '../lib/theme';

export function Quiz({ lesson }: { lesson: number }) {
  const questions = quizzes[lesson] ?? [];
  const { quiz, saveQuiz } = useProgress();
  const [picks, setPicks] = useState<(number | null)[]>(() => questions.map(() => null));
  const [submitted, setSubmitted] = useState(false);
  const best = quiz[lesson];

  if (!questions.length) return <Text>Chưa có câu hỏi cho buổi này.</Text>;

  const score = picks.reduce<number>((n, p, i) => n + (p === questions[i].answer ? 1 : 0), 0);
  const allAnswered = picks.every((p) => p !== null);

  const submit = () => {
    setSubmitted(true);
    saveQuiz(lesson, score, questions.length);
  };
  const retry = () => {
    setPicks(questions.map(() => null));
    setSubmitted(false);
  };

  return (
    <View>
      <Text style={st.title}>Kiểm tra cuối buổi</Text>
      <Text style={st.sub}>
        {questions.length} câu, đạt khi đúng từ {PASS_SCORE}/{questions.length}.
        {best ? ` Điểm cao nhất của bạn: ${best.best}/${best.total}.` : ''}
      </Text>

      {questions.map((q, i) => (
        <View key={i} style={st.card}>
          <Text style={st.q}>
            {i + 1}. {q.q}
          </Text>
          {q.options.map((o, j) => {
            const picked = picks[i] === j;
            const correct = j === q.answer;
            const showRight = submitted && correct;
            const showWrong = submitted && picked && !correct;
            return (
              <Pressable
                key={j}
                disabled={submitted}
                onPress={() => setPicks((p) => p.map((v, k) => (k === i ? j : v)))}
                style={[st.opt, picked && st.optPicked, showRight && st.optRight, showWrong && st.optWrong]}
                accessibilityRole="radio"
                accessibilityState={{ checked: picked }}
              >
                <Ionicons
                  name={showRight ? 'checkmark-circle' : showWrong ? 'close-circle' : picked ? 'radio-button-on' : 'radio-button-off'}
                  size={20}
                  color={showRight ? colors.greenMid : showWrong ? '#C0392B' : picked ? colors.green : colors.muted}
                />
                <Text style={st.optText}>{o}</Text>
              </Pressable>
            );
          })}
          {submitted && <Text style={st.explain}>{q.explain}</Text>}
        </View>
      ))}

      {!submitted ? (
        <Pressable onPress={submit} disabled={!allAnswered} style={[st.btn, !allAnswered && { opacity: 0.4 }]}>
          <Text style={st.btnText}>Nộp bài</Text>
        </Pressable>
      ) : (
        <View style={[st.result, score >= PASS_SCORE ? st.pass : st.fail]}>
          <Text style={st.resultText}>
            {score >= PASS_SCORE ? 'Đạt' : 'Chưa đạt'}: {score}/{questions.length} câu đúng
          </Text>
          <Text style={st.resultSub}>{score >= PASS_SCORE ? 'Bạn có thể sang buổi tiếp theo.' : 'Đọc lại các bài trong buổi rồi làm lại nhé.'}</Text>
          <Pressable onPress={retry} style={[st.btn, { marginTop: 12, backgroundColor: '#fff' }]}>
            <Text style={[st.btnText, { color: colors.green }]}>Làm lại</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const st = StyleSheet.create({
  title: { fontSize: 24, fontWeight: '800', color: colors.green, marginBottom: 6 },
  sub: { fontSize: 14, color: colors.muted, marginBottom: 12, lineHeight: 20 },
  card: { backgroundColor: colors.card, borderRadius: radius, padding: 14, marginBottom: 12, borderWidth: 1, borderColor: colors.line },
  q: { fontSize: 16, fontWeight: '700', color: colors.ink, marginBottom: 10, lineHeight: 22 },
  opt: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10, borderRadius: 10, borderWidth: 1, borderColor: colors.line, marginBottom: 6 },
  optPicked: { borderColor: colors.green, backgroundColor: colors.greenSoft },
  optRight: { borderColor: colors.greenMid, backgroundColor: '#DFF3E6' },
  optWrong: { borderColor: '#C0392B', backgroundColor: '#FBE6E4' },
  optText: { flex: 1, fontSize: 15, color: colors.ink, lineHeight: 20 },
  explain: { fontSize: 13, color: colors.muted, marginTop: 4, lineHeight: 19 },
  btn: { backgroundColor: colors.green, borderRadius: 999, paddingVertical: 13, alignItems: 'center', marginTop: 4 },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  result: { borderRadius: radius, padding: 16, marginTop: 4 },
  pass: { backgroundColor: colors.greenMid },
  fail: { backgroundColor: '#B9770E' },
  resultText: { color: '#fff', fontSize: 20, fontWeight: '800' },
  resultSub: { color: '#fff', marginTop: 4 },
});
