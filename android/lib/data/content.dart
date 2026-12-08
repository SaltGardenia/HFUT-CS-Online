import 'dart:convert';

import 'package:flutter/services.dart';

/// 内容模型 —— 字段与 android/tool/export_content.mjs 的产物一一对应。
///
/// 网页端的 HTML 片段（题干、解析、讲义正文）在这里原样保留为字符串，
/// 由 `HtmlText` 组件转成富文本渲染。
class IndexData {
  IndexData(this.site, this.stats, this.quizzes, this.courses);

  final SiteInfo site;
  final Stats stats;
  final List<QuizCard> quizzes;
  final List<CourseCard> courses;

  static IndexData fromJson(Map<String, dynamic> j) => IndexData(
    SiteInfo.fromJson(j['site'] as Map<String, dynamic>),
    Stats.fromJson(j['stats'] as Map<String, dynamic>),
    (j['quizzes'] as List)
        .map((e) => QuizCard.fromJson(e as Map<String, dynamic>))
        .toList(),
    (j['courses'] as List)
        .map((e) => CourseCard.fromJson(e as Map<String, dynamic>))
        .toList(),
  );
}

class SiteInfo {
  SiteInfo(this.name, this.sub, this.repo);
  final String name;
  final String sub;
  final String repo;
  factory SiteInfo.fromJson(Map<String, dynamic> j) =>
      SiteInfo(j['name'], j['sub'], j['repo']);
}

class Stats {
  Stats(this.semesters, this.courses, this.files, this.courseware, this.exams);
  final int semesters;
  final int courses;
  final int files;
  final int courseware;
  final int exams;
  factory Stats.fromJson(Map<String, dynamic> j) => Stats(
    j['semesters'] as int,
    j['courses'] as int,
    j['files'] as int,
    j['courseware'] as int,
    j['exams'] as int,
  );
}

class QuizCard {
  QuizCard(this.slug, this.name, this.count);
  final String slug;
  final String name;
  final int count;
  factory QuizCard.fromJson(Map<String, dynamic> j) =>
      QuizCard(j['slug'], j['name'], j['count'] as int);
}

class CourseCard {
  CourseCard(
    this.id,
    this.name,
    this.semester,
    this.base,
    this.source,
    this.hasContent,
    this.chapters,
    this.papers,
    this.questions,
    this.accent,
  );
  final String id;
  final String name;
  final String semester;
  final String base;
  final String source;
  final bool hasContent;
  final int chapters;
  final int papers;
  final int questions;

  factory CourseCard.fromJson(Map<String, dynamic> j) => CourseCard(
    j['id'],
    j['name'],
    j['semester'],
    j['base'],
    j['source'],
    j['hasContent'] as bool,
    j['chapters'] as int,
    j['papers'] as int,
    j['questions'] as int,
    j['accent'] as String?,
  );

  /// 一课一色（来自网页 tokens.css）
  final String? accent;
}

// ── 课程包 ─────────────────────────────────────────────────────────────────
class CoursePackage {
  CoursePackage(
    this.name,
    this.base,
    this.tip,
    this.unit,
    this.source,
    this.lede,
    this.introCards,
    this.chapterBlurbs,
    this.chapters,
    this.papers,
    this.units,
    this.kindLabel,
    this.suggestions,
  );

  final String name;
  final String base;
  final String tip;
  final String unit;
  final String source;
  final String lede;
  final List<IntroCard> introCards;
  final Map<String, String> chapterBlurbs;
  final List<Chapter> chapters;
  final List<Paper> papers;
  final List<Unit>? units;
  final Map<String, String>? kindLabel;
  final List<String> suggestions;

  factory CoursePackage.fromJson(Map<String, dynamic> j) => CoursePackage(
    j['name'] ?? '',
    j['base'] ?? '',
    j['tip'] ?? '',
    j['unit'] ?? '章',
    j['source'] ?? '',
    j['lede'] ?? '',
    ((j['introCards'] ?? []) as List)
        .map((e) => IntroCard(e['title'] ?? '', e['body'] ?? ''))
        .toList(),
    Map<String, String>.from((j['chapterBlurbs'] as Map?) ?? {}),
    ((j['chapters'] ?? []) as List)
        .map((e) => Chapter.fromJson(e as Map<String, dynamic>))
        .toList(),
    ((j['papers'] ?? []) as List)
        .map((e) => Paper.fromJson(e as Map<String, dynamic>))
        .toList(),
    j['units'] == null
        ? null
        : (j['units'] as List)
              .map(
                (e) => Unit(
                  e['id'] ?? '',
                  e['label'] ?? '',
                  e['short'] ?? '',
                  List<String>.from(e['chapters'] ?? []),
                ),
              )
              .toList(),
    j['kindLabel'] == null
        ? null
        : Map<String, String>.from(j['kindLabel'] as Map),
    List<String>.from((j['suggestions'] as List?) ?? []),
  );
}

class IntroCard {
  IntroCard(this.title, this.body);
  final String title;
  final String body;
}

class Unit {
  Unit(this.id, this.label, this.short, this.chapters);
  final String id;
  final String label;
  final String short;
  final List<String> chapters;
}

class Chapter {
  Chapter(
    this.id,
    this.no,
    this.title,
    this.subtitle,
    this.lede,
    this.toc,
    this.sections,
  );
  final String id;
  final String no;
  final String title;
  final String subtitle;
  final String lede;
  final List<TocEntry> toc;
  final List<Section> sections;

  int get wordCount => sections.fold(0, (n, s) => n + s.wordCount);

  factory Chapter.fromJson(Map<String, dynamic> j) => Chapter(
    j['id'],
    j['no'] ?? '',
    j['title'] ?? '',
    j['subtitle'] ?? '',
    j['lede'] ?? '',
    ((j['toc'] ?? []) as List)
        .map((e) => TocEntry(e['id'], e['text'], e['level'] as int? ?? 2))
        .toList(),
    ((j['sections'] ?? []) as List)
        .map((e) => Section.fromJson(e as Map<String, dynamic>))
        .toList(),
  );
}

class TocEntry {
  TocEntry(this.id, this.text, this.level);
  final String id;
  final String text;
  final int level;
}

class Section {
  Section(this.id, this.heading, this.blocks);
  final String id;
  final String heading;
  final List<Block> blocks;
  int get wordCount => blocks.fold(0, (n, b) => n + b.text.length);

  factory Section.fromJson(Map<String, dynamic> j) => Section(
    j['id'],
    j['heading'] ?? '',
    ((j['blocks'] ?? []) as List)
        .map((e) => Block.fromJson(e as Map<String, dynamic>))
        .toList(),
  );
}

/// 正文块：html（讲义）/ quiz（章内自测）
class Block {
  Block({this.html, this.quiz});
  final String? html;
  final Quiz? quiz;

  String get text => html ?? quiz?.question ?? '';

  factory Block.fromJson(Map<String, dynamic> j) {
    if (j['type'] == 'quiz') {
      return Block(quiz: Quiz.fromJson(j['quiz'] as Map<String, dynamic>));
    }
    return Block(html: j['html'] ?? '');
  }
}

class Quiz {
  Quiz(
    this.kind,
    this.question,
    this.options,
    this.answer,
    this.explanation,
    this.note,
    this.tag,
  );
  final String kind;
  final String question;
  final List<String> options;
  final String answer;
  final String explanation;
  final String note;
  final String tag;

  factory Quiz.fromJson(Map<String, dynamic> j) => Quiz(
    j['kind'] ?? 'single',
    j['question'] ?? '',
    List<String>.from((j['options'] as List?) ?? []),
    j['answer'] ?? '',
    j['explanation'] ?? '',
    j['note'] ?? '',
    j['tag'] ?? '',
  );
}

class Paper {
  Paper(
    this.id,
    this.title,
    this.source,
    this.answerSource,
    this.sections,
    this.intro,
    this.questions,
  );
  final String id;
  final String title;
  final String source;
  final String answerSource;
  final List<PaperSection> sections;
  final String intro;
  final List<Question> questions;

  factory Paper.fromJson(Map<String, dynamic> j) => Paper(
    j['id'],
    j['title'] ?? '',
    j['source'] ?? '',
    j['answerSource'] ?? '',
    ((j['sections'] ?? []) as List)
        .map(
          (e) => PaperSection(
            e['title'] ?? '',
            List<String>.from(e['questionIds'] ?? []),
          ),
        )
        .toList(),
    j['intro'] ?? '',
    ((j['questions'] ?? []) as List)
        .map((e) => Question.fromJson(e as Map<String, dynamic>))
        .toList(),
  );
}

class PaperSection {
  PaperSection(this.title, this.questionIds);
  final String title;
  final List<String> questionIds;
}

class Question {
  Question(
    this.id,
    this.kind,
    this.label,
    this.revealOnly,
    this.question,
    this.options,
    this.answer,
    this.explanation,
    this.tags,
  );
  final String id;
  final String kind;
  final String? label;
  final bool revealOnly;
  final String question;
  final List<String>? options;
  final String answer;
  final String explanation;
  final List<QTag> tags;

  /// 选项字母：single/multi 的答案是 A、C 这样的字母
  static const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

  bool get isChoice => kind == 'single' || kind == 'multi' || kind == 'judge';

  /// 正确选项下标集合（判断题为 对=0 / 错=1）
  Set<int> get correctIndexes {
    if (kind == 'judge') {
      return {
        answer.trim().startsWith('对') || answer.trim().startsWith('正确') ? 0 : 1,
      };
    }
    final set = <int>{};
    for (final m in RegExp(r'[A-Z]').allMatches(answer.toUpperCase())) {
      final i = letters.indexOf(m.group(0)!);
      if (i >= 0) set.add(i);
    }
    return set;
  }

  factory Question.fromJson(Map<String, dynamic> j) => Question(
    j['id'],
    j['kind'] ?? 'single',
    j['label'] as String?,
    j['revealOnly'] as bool? ?? false,
    j['question'] ?? '',
    j['options'] == null ? null : List<String>.from(j['options'] as List),
    j['answer'] ?? '',
    j['explanation'] ?? '',
    ((j['tags'] ?? []) as List)
        .map(
          (e) => QTag(e['deck'] as int? ?? 0, e['sec'] ?? '', e['text'] ?? ''),
        )
        .toList(),
  );
}

class QTag {
  QTag(this.deck, this.sec, this.text);
  final int deck;
  final String sec;
  final String text;
}

// ── 学习通题库 ─────────────────────────────────────────────────────────────
class QuizBank {
  QuizBank(this.slug, this.name, this.questions);
  final String slug;
  final String name;
  final List<BankQuestion> questions;

  factory QuizBank.fromJson(Map<String, dynamic> j) => QuizBank(
    j['slug'],
    j['name'],
    (j['questions'] as List)
        .map((e) => BankQuestion.fromJson(e as Map<String, dynamic>))
        .toList(),
  );
}

class BankQuestion {
  BankQuestion(
    this.id,
    this.chapter,
    this.kind,
    this.question,
    this.options,
    this.answer,
    this.explanation,
  );
  final String id;
  final String chapter;

  /// single / multiple / judge / fill / essay
  final String kind;
  final String question;
  final List<String> options;

  /// 选择题：正确项下标；判断题：0 对 / 1 错；填空简答：答案文本
  final Object answer;
  final String explanation;

  bool get isChoice =>
      kind == 'single' || kind == 'multiple' || kind == 'judge';

  Set<int> get correctIndexes {
    if (answer is List) return Set<int>.from(answer as List);
    return {};
  }

  String get answerText => answer is List ? '' : answer.toString();

  factory BankQuestion.fromJson(Map<String, dynamic> j) => BankQuestion(
    j['id'],
    j['chapter'] ?? '',
    j['kind'] ?? 'single',
    j['question'] ?? '',
    List<String>.from((j['options'] as List?) ?? []),
    j['answer'] ?? '',
    j['explanation'] ?? '',
  );
}

// ── 资源读取 ───────────────────────────────────────────────────────────────
/// 内容包读取器：index 常驻内存，课程与题库按需加载（与网页的 lazy import 对齐）。
class ContentRepository {
  ContentRepository._();
  static final ContentRepository instance = ContentRepository._();

  IndexData? _index;
  final Map<String, CoursePackage> _courses = {};
  final Map<String, QuizBank> _banks = {};

  static Future<Map<String, dynamic>> _read(String path) async {
    final raw = await rootBundle.loadString('assets/content/$path');
    return jsonDecode(raw) as Map<String, dynamic>;
  }

  Future<IndexData> index() async =>
      _index ??= IndexData.fromJson(await _read('index.json'));

  Future<CoursePackage> course(String id) async {
    if (_courses.containsKey(id)) return _courses[id]!;
    final pkg = CoursePackage.fromJson(await _read('course/$id.json'));
    _courses[id] = pkg;
    return pkg;
  }

  Future<QuizBank> bank(String slug) async {
    if (_banks.containsKey(slug)) return _banks[slug]!;
    final bank = QuizBank.fromJson(await _read('quiz/$slug.json'));
    _banks[slug] = bank;
    return bank;
  }
}
