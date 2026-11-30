-- The brand is written as one word, "DeshiMart". Fix the starting banner seeded in round 2
-- (only if the admin has not already changed it).
update public.banners set title = 'Sell on DeshiMart' where title = 'Sell on Deshi Mart';
