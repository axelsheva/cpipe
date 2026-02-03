# cpipe

CLI утилита для pipeline-обработки текста через Claude Code с использованием Fabric-паттернов.

## Особенности

- Применяет [Fabric-паттерны](https://github.com/danielmiessler/fabric) к тексту
- Поддерживает цепочки паттернов (pipeline)
- Работает через `claude` CLI — не требует отдельного API ключа
- Unix-friendly: stdin/stdout, pipes

## Установка

```bash
cd cpipe
npm install
npm run build
npm link
```

## Использование

### Один паттерн

```bash
# Через pipe
cat article.txt | cpipe summarize

# Через stdin
cpipe summarize < article.txt

# Через флаг -i
cpipe summarize -i article.txt
```

### Pipeline (цепочка паттернов)

```bash
# Два паттерна в одном процессе
cat transcript.txt | cpipe -p analyze_meeting_extract,analyze_meeting_normalize

# Три паттерна
cpipe -p summarize,extract_ideas,improve_writing < draft.txt
```

### Unix pipes

```bash
# Каждый паттерн в отдельном процессе
cat text.txt | cpipe summarize | cpipe extract_wisdom

# Комбинирование с другими утилитами
curl -s https://example.com/article | cpipe summarize | tee summary.txt
```

### Выбор модели

```bash
# По умолчанию — sonnet
cpipe summarize < text.txt

# Быстрее — haiku
cpipe summarize -m haiku < text.txt

# Мощнее — opus
cpipe summarize -m opus < text.txt
```

### Сохранение в файл

```bash
# Через stdout
cpipe summarize < input.txt > output.txt

# Через флаг -o
cpipe summarize -i input.txt -o output.txt
```

## Утилиты

```bash
# Список всех паттернов
cpipe -l
cpipe --list

# Показать содержимое паттерна
cpipe -s summarize
cpipe --show extract_wisdom

# Dry run — показать план без выполнения
cpipe --dry-run -p summarize,extract_ideas < text.txt
```

## Флаги

| Флаг | Описание |
|------|----------|
| `-p, --pipeline <p1,p2,...>` | Цепочка паттернов через запятую |
| `-m, --model <model>` | Модель: `sonnet` (default), `opus`, `haiku` |
| `-i, --input <file>` | Входной файл (вместо stdin) |
| `-o, --output <file>` | Выходной файл (вместо stdout) |
| `-l, --list` | Список доступных паттернов |
| `-s, --show <pattern>` | Показать содержимое паттерна |
| `-v, --verbose` | Подробный вывод |
| `--dry-run` | Показать план без выполнения |
| `-h, --help` | Справка |
| `-V, --version` | Версия |

## Переменные окружения

| Переменная | Описание | По умолчанию |
|------------|----------|--------------|
| `FABRIC_PATTERNS_DIR` | Путь к паттернам | `~/.config/fabric/patterns` |
| `CPIPE_MODEL` | Модель по умолчанию | `sonnet` |
| `CPIPE_CLAUDE_BIN` | Путь к claude CLI | `claude` |

## Примеры

### Анализ митинга

```bash
# Быстрый анализ
cpipe analyze_meeting_quick < meeting.txt

# Двухпроходный анализ (для сложных митингов)
cpipe -p analyze_meeting_extract,analyze_meeting_normalize < meeting.txt

# С JSON для импорта в Jira/Linear
cpipe analyze_meeting_tasks < meeting.txt
```

### Работа с текстом

```bash
# Саммари статьи
curl -s https://example.com/article.html | cpipe summarize

# Извлечь идеи и улучшить текст
cpipe -p extract_ideas,improve_writing < draft.txt

# Анализ утверждений
cpipe analyze_claims < news_article.txt
```

### Работа с кодом

```bash
# Объяснить код
cpipe explain_code < script.py

# Code review
cpipe review_code < pull_request.diff
```

## Требования

- Node.js >= 18
- [Claude Code CLI](https://claude.ai/claude-code) установлен и авторизован
- Fabric-паттерны в `~/.config/fabric/patterns/`

## Лицензия

MIT
