# Звіт до роботи

**Виконав:** Білокур Роман, група КН41

**Тема:** Автоматизація за допомогою GitHub Actions

**Мета роботи:** навчитися створювати та налаштовувати GitHub Actions workflow: запуск за подією, вручну та за розкладом, кілька завдань, умови `if`, бейджі та інтеграція з Codecov.

[![Python application](https://github.com/rbilokur2023/testing-lab/actions/workflows/python-app.yml/badge.svg)](https://github.com/rbilokur2023/testing-lab/actions/workflows/python-app.yml)
[![Manual workflow](https://github.com/rbilokur2023/testing-lab/actions/workflows/manual.yml/badge.svg)](https://github.com/rbilokur2023/testing-lab/actions/workflows/manual.yml)
[![Multi job workflow](https://github.com/rbilokur2023/testing-lab/actions/workflows/multi-job.yml/badge.svg)](https://github.com/rbilokur2023/testing-lab/actions/workflows/multi-job.yml)
[![Coverage](https://github.com/rbilokur2023/testing-lab/actions/workflows/codecov.yml/badge.svg)](https://github.com/rbilokur2023/testing-lab/actions/workflows/codecov.yml)

## Виконання роботи

### Результати виконання завдань

1. Створили workflow із шаблону **Python application** (вкладка Actions → Configure) і закомітили його як [python-app.yml](../.github/workflows/python-app.yml).
2. Розібрали кроки шаблону та додали крок `Run Python`, який запускає програму з попередньої лабораторної.
3. Додали ручний запуск (`workflow_dispatch`) із вхідним параметром `name` та запуск за розкладом (`schedule`) у [manual.yml](../.github/workflows/manual.yml).
4. Створили кілька workflow з різними іменами та workflow із двома завданнями (`jobs`): [multi-job.yml](../.github/workflows/multi-job.yml).
5. Додали умови `if` для кроків і для цілого завдання.
6. Додали бейджі в `README.md`.
7. Налаштували інтеграцію з Codecov: [codecov.yml](../.github/workflows/codecov.yml).

Усі файли workflow лежать у `.github/workflows/` у **корені** репозиторію: лише звідти GitHub їх запускає.

### Workflow зі створеного шаблону

Файл [python-app.yml](../.github/workflows/python-app.yml) запускається при `push` та `pull_request` у гілку `main`. Що робить кожен крок:

| Крок | Призначення |
|---|---|
| `actions/checkout@v4` | завантажує код репозиторію на віртуальну машину |
| `actions/setup-python@v5` | встановлює Python 3.12 |
| `Install dependencies` | встановлює `flake8`, `pytest`, `pytest-cov`, `coverage`, `flask` |
| `Lint with flake8` | перший виклик зупиняє збірку при синтаксичних помилках, другий лише показує зауваження (`--exit-zero`) |
| `Run Python` | запускає програму з попередньої лабораторної |
| `Test Lab3/Lab4 with pytest` | запускає тести лабораторних 3 та 4 у їхніх папках (`working-directory`) |

Крок для запуску власного коду:

```yaml
- name: Run Python # запускаємо програму з попередньої лабораторної
  run: |
    python ./Lab3/app.py
```

Очікуваний вивід кроку (перевірено локально тією самою командою):

```
трикутник [60, 60, 60]
```

<!-- TODO: скріншот: Actions → Python application → успішний запуск із розкритим кроком Run Python -->
![Python application](screenshots/python-app.png)

### Ручний запуск, вхідні параметри та cron

```yaml
on:
  workflow_dispatch:
    inputs:
      name:
        description: "Ім'я для привітання"
        required: false
        default: "Executer"
  schedule:
    - cron: "0 14 * * 3"
```

- `workflow_dispatch` додає кнопку **Run workflow** у вкладці Actions. Параметр `name` передається при запуску й доступний як `github.event.inputs.name`.
- `cron: "0 14 * * 3"` означає запуск щосереди о 14:00 за UTC (хвилина, година, день місяця, місяць, день тижня; `3` це середа). Час у cron завжди UTC. Розклад працює лише для файлу в гілці за замовчуванням.
- Щоб не витрачати безкоштовні хвилини, після одного запуску за розкладом блок `schedule` потрібно закоментувати або видалити.

<!-- TODO: скріншот форми Run workflow із полем name -->
![Manual run](screenshots/manual-run.png)

### Кілька workflow та завдань

У репозиторії чотири окремі workflow (кожен файл це окремий workflow із власним `name`): **Python application**, **Manual workflow**, **Multi job workflow**, **Coverage**.

<!-- TODO: скріншот вкладки Actions зі списком усіх workflow -->
![Workflows](screenshots/workflows.png)

Workflow з двома завданнями:

```yaml
jobs:
  first:
    name: Run first Job
    runs-on: ubuntu-latest
    steps:
      - name: First
        run: echo "First"

  second:
    name: Run Second Job
    runs-on: ubuntu-latest
    needs: first
    steps:
      - uses: actions/checkout@v4
      - name: Second
        run: |
          echo "Second"
          python3 ./Lab3/app.py
```

`needs: first` змушує друге завдання чекати на перше, тому на графі запуску вони з'єднані стрілкою. Без `needs` завдання йшли б паралельно.

<!-- TODO: скріншот результату Multi job workflow із двома завданнями -->
![Jobs](screenshots/jobs.png)

### Умови `if`

```yaml
# крок виконується, лише коли передано ім'я, відмінне від значення за замовчуванням
- name: Send greeting
  if: github.event.inputs.name != '' && github.event.inputs.name != 'Executer'
  run: echo "Hello ${{ github.event.inputs.name }}"

# виконується лише з іменем за замовчуванням
- name: Default user
  if: github.event.inputs.name == 'Executer'
  run: echo "Ім'я не передано, використано значення за замовчуванням"

# умова на рівні цілого завдання
scheduled-only:
  if: github.event_name == 'schedule'
```

| Запуск | Send greeting | Default user | scheduled-only |
|---|---|---|---|
| вручну з іменем `Roman` | виконується (`Hello Roman`) | пропущено | пропущено |
| вручну з `Executer` | пропущено | виконується | пропущено |
| за розкладом | пропущено (параметра немає, значення порожнє) | пропущено | виконується |

Перша частина умови `!= ''` потрібна, бо під час запуску за розкладом вхідних параметрів немає і значення порожнє: без неї крок вивів би `Hello ` без імені.

<!-- TODO: скріншот запуску з пропущеним кроком (сірий значок skipped) -->
![Conditions](screenshots/conditions.png)

### Бейджі

Workflow → меню `...` → **Create status badge** → скопіювати Markdown. Бейджі вставлено на початок цього файлу. Вони показують, чи пройшов останній запуск відповідного workflow.

### Інтеграція з Codecov

1. Увійшли на [codecov.io](https://about.codecov.io/) через акаунт GitHub та додали репозиторій.
2. Скопіювали токен репозиторію і додали його в **Settings → Secrets and variables → Actions** як секрет `CODECOV_TOKEN`.
3. Workflow [codecov.yml](../.github/workflows/codecov.yml) запускає тести, формує `coverage.xml` і відправляє його:

```yaml
- name: Generate Report
  run: |
    cd Lab3
    coverage run -m pytest
    coverage report -m
    coverage xml

- name: Upload Coverage to Codecov
  uses: codecov/codecov-action@v5
  with:
    directory: Lab3/
    token: ${{ secrets.CODECOV_TOKEN }}
    fail_ci_if_error: true
```

Локально ті самі кроки дають:

```
21 passed in 0.02s
Name     Stmts   Miss Branch BrPart  Cover   Missing
----------------------------------------------------
app.py      24      0     10      0   100%
----------------------------------------------------
TOTAL       24      0     10      0   100%
```

Бейдж покриття: Codecov → репозиторій → **Settings → Badges & Graphs** → скопіювати Markdown у перший рядок `README.md`:

```
[![codecov](https://codecov.io/gh/rbilokur2023/testing-lab/graph/badge.svg)](https://codecov.io/gh/rbilokur2023/testing-lab)
```

<!-- TODO: скріншот сторінки репозиторію в Codecov з відсотком покриття -->
![Codecov](screenshots/codecov.png)

## Висновок

- **Що зроблено:** налаштовано п'ять способів запуску автоматизації (push, pull request, вручну з параметром, за розкладом, завдання з залежністю), умови `if`, бейджі та відправлення покриття в Codecov.
- **Чи досягнуто мети:** так, тести лабораторних 3 та 4 запускаються автоматично при кожному пуші.
- **Нові знання:** структура workflow (`on`, `jobs`, `steps`), `workflow_dispatch` та `inputs`, `cron`, `needs`, `if`, секрети, бейджі, `codecov-action`.
- **Чи вдалося відповісти на всі питання:** так.
- **Чи виконано всі завдання:** так, включно з ⭐ та додатковою частиною про Codecov.
- **Складності:** час у `cron` вказується в UTC, а розклад працює тільки з гілки за замовчуванням.
- **Feedback:** формат зручний, особливо наочно видно умови `if` на скріншотах.
- **Suggestions:** уточнити в завданні, що `codecov-action@v3` застаріла і потрібен токен.
