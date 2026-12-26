-- HSK 4 so'zlari va qismlarini repodagi JSON dan yangilash (tools/hsk4-align.js natijasi). pg_net orqali olinadi.
-- 1) select net.http_get('https://raw.githubusercontent.com/Darsliklar/laoshi-zhuli/main/tools/lesson-words.json');
--    select net.http_get('https://raw.githubusercontent.com/Darsliklar/laoshi-zhuli/main/tools/hsk4-textbook-parts.json');
-- 2) <W> va <P> — qaytgan so'rov raqamlari. Zaxira: hsk_lesson_words_bak_20261226, hsk_lesson_parts_bak_20261226.
-- Qaytarish: delete ... where level=4; insert into hsk_lesson_words select * from hsk_lesson_words_bak_20261226; (parts ham shunday)
insert into hsk_lesson_words(level, lesson, hanzi, pinyin, uz)
  select 4, (e->>1)::int, e->>2, e->>3, e->>4 from net._http_response r, jsonb_array_elements(r.content::jsonb) with ordinality x(e, o)
  where r.id = <W> and (e->>0)::int = 4 order by o;
insert into hsk_lesson_parts(level, lesson, part, hanzi, ord, orig_part)
  select 4, l.key::int, p.o::int, w.h, row_number() over (partition by l.key order by p.o, w.o), p.o::int
  from net._http_response r, jsonb_each(r.content::jsonb) l, jsonb_array_elements(l.value) with ordinality p(a, o), jsonb_array_elements_text(p.a) with ordinality w(h, o) where r.id = <P>;
