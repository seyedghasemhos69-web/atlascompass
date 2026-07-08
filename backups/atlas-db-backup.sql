--
-- PostgreSQL database dump
--

\restrict 5YJaV9uFCpl79s47q9stMhNJFg1Pv2dxQAtZ1d2JlIEjqdEqU8b4GsXN38v3G4e

-- Dumped from database version 16.10
-- Dumped by pg_dump version 16.10

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: knowledge_type; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.knowledge_type AS ENUM (
    'LABORATORY_TEST',
    'IMAGING',
    'DIAGNOSTIC_PROCEDURE',
    'SCREENING',
    'MEASUREMENT'
);


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: departments; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.departments (
    id integer NOT NULL,
    slug text NOT NULL,
    name text NOT NULL,
    summary text NOT NULL,
    overview text NOT NULL,
    what_it_treats text NOT NULL,
    common_symptoms text NOT NULL,
    when_to_visit text NOT NULL,
    common_procedures text NOT NULL,
    seo_title text,
    seo_description text,
    status text DEFAULT 'draft'::text NOT NULL,
    verified boolean DEFAULT false NOT NULL,
    last_verified_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: departments_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.departments_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: departments_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.departments_id_seq OWNED BY public.departments.id;


--
-- Name: doctor_affiliations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.doctor_affiliations (
    id integer NOT NULL,
    doctor_id integer NOT NULL,
    hospital_id integer NOT NULL,
    department_id integer,
    designation text NOT NULL,
    is_primary boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: doctor_affiliations_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.doctor_affiliations_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: doctor_affiliations_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.doctor_affiliations_id_seq OWNED BY public.doctor_affiliations.id;


--
-- Name: doctors; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.doctors (
    id integer NOT NULL,
    slug text NOT NULL,
    name text NOT NULL,
    qualification text NOT NULL,
    designation text NOT NULL,
    short_bio text NOT NULL,
    languages text NOT NULL,
    experience_years integer NOT NULL,
    seo_title text,
    seo_description text,
    status text DEFAULT 'draft'::text NOT NULL,
    verified boolean DEFAULT false NOT NULL,
    last_verified_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: doctors_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.doctors_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: doctors_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.doctors_id_seq OWNED BY public.doctors.id;


--
-- Name: facilities; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.facilities (
    id integer NOT NULL,
    slug text NOT NULL,
    name text NOT NULL,
    category text NOT NULL,
    summary text NOT NULL,
    overview text NOT NULL,
    patient_information text NOT NULL,
    seo_title text,
    seo_description text,
    status text DEFAULT 'draft'::text NOT NULL,
    verified boolean DEFAULT false NOT NULL,
    last_verified_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: facilities_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.facilities_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: facilities_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.facilities_id_seq OWNED BY public.facilities.id;


--
-- Name: guides; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.guides (
    id integer NOT NULL,
    slug text NOT NULL,
    title text NOT NULL,
    summary text NOT NULL,
    content text NOT NULL,
    category text NOT NULL,
    status text DEFAULT 'draft'::text NOT NULL,
    seo_title text,
    seo_description text,
    last_verified_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: guides_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.guides_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: guides_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.guides_id_seq OWNED BY public.guides.id;


--
-- Name: hospital_departments; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.hospital_departments (
    id integer NOT NULL,
    hospital_id integer NOT NULL,
    department_id integer NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: hospital_departments_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.hospital_departments_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: hospital_departments_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.hospital_departments_id_seq OWNED BY public.hospital_departments.id;


--
-- Name: hospital_facilities; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.hospital_facilities (
    id integer NOT NULL,
    hospital_id integer NOT NULL,
    facility_id integer NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: hospital_facilities_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.hospital_facilities_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: hospital_facilities_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.hospital_facilities_id_seq OWNED BY public.hospital_facilities.id;


--
-- Name: hospital_guides; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.hospital_guides (
    id integer NOT NULL,
    hospital_id integer NOT NULL,
    guide_id integer NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: hospital_guides_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.hospital_guides_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: hospital_guides_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.hospital_guides_id_seq OWNED BY public.hospital_guides.id;


--
-- Name: hospitals; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.hospitals (
    id integer NOT NULL,
    slug text NOT NULL,
    name text NOT NULL,
    hospital_type text NOT NULL,
    city text NOT NULL,
    state text NOT NULL,
    country text NOT NULL,
    address text NOT NULL,
    phone text,
    website text,
    emergency_available boolean DEFAULT false NOT NULL,
    verified boolean DEFAULT false NOT NULL,
    last_verified_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: hospitals_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.hospitals_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: hospitals_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.hospitals_id_seq OWNED BY public.hospitals.id;


--
-- Name: medical_knowledge; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.medical_knowledge (
    id integer NOT NULL,
    slug text NOT NULL,
    name text NOT NULL,
    knowledge_type public.knowledge_type NOT NULL,
    summary text NOT NULL,
    overview text NOT NULL,
    purpose text NOT NULL,
    preparation text NOT NULL,
    how_it_is_performed text NOT NULL,
    seo_title text,
    seo_description text,
    status text DEFAULT 'draft'::text NOT NULL,
    verified boolean DEFAULT false NOT NULL,
    last_verified_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: medical_knowledge_departments; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.medical_knowledge_departments (
    id integer NOT NULL,
    medical_knowledge_id integer NOT NULL,
    department_id integer NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: medical_knowledge_departments_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.medical_knowledge_departments_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: medical_knowledge_departments_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.medical_knowledge_departments_id_seq OWNED BY public.medical_knowledge_departments.id;


--
-- Name: medical_knowledge_guides; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.medical_knowledge_guides (
    id integer NOT NULL,
    medical_knowledge_id integer NOT NULL,
    guide_id integer NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: medical_knowledge_guides_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.medical_knowledge_guides_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: medical_knowledge_guides_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.medical_knowledge_guides_id_seq OWNED BY public.medical_knowledge_guides.id;


--
-- Name: medical_knowledge_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.medical_knowledge_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: medical_knowledge_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.medical_knowledge_id_seq OWNED BY public.medical_knowledge.id;


--
-- Name: opd_schedule_slots; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.opd_schedule_slots (
    id integer NOT NULL,
    opd_schedule_id integer NOT NULL,
    day_of_week integer NOT NULL,
    start_time text NOT NULL,
    end_time text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: opd_schedule_slots_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.opd_schedule_slots_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: opd_schedule_slots_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.opd_schedule_slots_id_seq OWNED BY public.opd_schedule_slots.id;


--
-- Name: opd_schedules; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.opd_schedules (
    id integer NOT NULL,
    slug text NOT NULL,
    hospital_id integer NOT NULL,
    department_id integer,
    doctor_affiliation_id integer,
    title text NOT NULL,
    registration_required boolean DEFAULT false NOT NULL,
    online_registration_available boolean DEFAULT false NOT NULL,
    notes text,
    status text DEFAULT 'draft'::text NOT NULL,
    verified boolean DEFAULT false NOT NULL,
    last_verified_at timestamp with time zone,
    seo_title text,
    seo_description text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: opd_schedules_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.opd_schedules_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: opd_schedules_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.opd_schedules_id_seq OWNED BY public.opd_schedules.id;


--
-- Name: registration_guidance; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.registration_guidance (
    id integer NOT NULL,
    hospital_id integer,
    opd_schedule_id integer,
    registration_timing text NOT NULL,
    counter_location text,
    walk_in_allowed boolean DEFAULT true NOT NULL,
    online_registration_available boolean DEFAULT false NOT NULL,
    online_portal_url text,
    documents_required text,
    first_visit_instructions text,
    follow_up_visit_instructions text,
    patient_tips text,
    status text DEFAULT 'draft'::text NOT NULL,
    verified boolean DEFAULT false NOT NULL,
    last_verified_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: registration_guidance_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.registration_guidance_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: registration_guidance_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.registration_guidance_id_seq OWNED BY public.registration_guidance.id;


--
-- Name: departments id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.departments ALTER COLUMN id SET DEFAULT nextval('public.departments_id_seq'::regclass);


--
-- Name: doctor_affiliations id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.doctor_affiliations ALTER COLUMN id SET DEFAULT nextval('public.doctor_affiliations_id_seq'::regclass);


--
-- Name: doctors id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.doctors ALTER COLUMN id SET DEFAULT nextval('public.doctors_id_seq'::regclass);


--
-- Name: facilities id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.facilities ALTER COLUMN id SET DEFAULT nextval('public.facilities_id_seq'::regclass);


--
-- Name: guides id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.guides ALTER COLUMN id SET DEFAULT nextval('public.guides_id_seq'::regclass);


--
-- Name: hospital_departments id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.hospital_departments ALTER COLUMN id SET DEFAULT nextval('public.hospital_departments_id_seq'::regclass);


--
-- Name: hospital_facilities id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.hospital_facilities ALTER COLUMN id SET DEFAULT nextval('public.hospital_facilities_id_seq'::regclass);


--
-- Name: hospital_guides id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.hospital_guides ALTER COLUMN id SET DEFAULT nextval('public.hospital_guides_id_seq'::regclass);


--
-- Name: hospitals id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.hospitals ALTER COLUMN id SET DEFAULT nextval('public.hospitals_id_seq'::regclass);


--
-- Name: medical_knowledge id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.medical_knowledge ALTER COLUMN id SET DEFAULT nextval('public.medical_knowledge_id_seq'::regclass);


--
-- Name: medical_knowledge_departments id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.medical_knowledge_departments ALTER COLUMN id SET DEFAULT nextval('public.medical_knowledge_departments_id_seq'::regclass);


--
-- Name: medical_knowledge_guides id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.medical_knowledge_guides ALTER COLUMN id SET DEFAULT nextval('public.medical_knowledge_guides_id_seq'::regclass);


--
-- Name: opd_schedule_slots id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.opd_schedule_slots ALTER COLUMN id SET DEFAULT nextval('public.opd_schedule_slots_id_seq'::regclass);


--
-- Name: opd_schedules id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.opd_schedules ALTER COLUMN id SET DEFAULT nextval('public.opd_schedules_id_seq'::regclass);


--
-- Name: registration_guidance id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.registration_guidance ALTER COLUMN id SET DEFAULT nextval('public.registration_guidance_id_seq'::regclass);


--
-- Data for Name: departments; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.departments (id, slug, name, summary, overview, what_it_treats, common_symptoms, when_to_visit, common_procedures, seo_title, seo_description, status, verified, last_verified_at, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: doctor_affiliations; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.doctor_affiliations (id, doctor_id, hospital_id, department_id, designation, is_primary, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: doctors; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.doctors (id, slug, name, qualification, designation, short_bio, languages, experience_years, seo_title, seo_description, status, verified, last_verified_at, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: facilities; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.facilities (id, slug, name, category, summary, overview, patient_information, seo_title, seo_description, status, verified, last_verified_at, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: guides; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.guides (id, slug, title, summary, content, category, status, seo_title, seo_description, last_verified_at, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: hospital_departments; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.hospital_departments (id, hospital_id, department_id, created_at) FROM stdin;
\.


--
-- Data for Name: hospital_facilities; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.hospital_facilities (id, hospital_id, facility_id, created_at) FROM stdin;
\.


--
-- Data for Name: hospital_guides; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.hospital_guides (id, hospital_id, guide_id, created_at) FROM stdin;
\.


--
-- Data for Name: hospitals; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.hospitals (id, slug, name, hospital_type, city, state, country, address, phone, website, emergency_available, verified, last_verified_at, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: medical_knowledge; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.medical_knowledge (id, slug, name, knowledge_type, summary, overview, purpose, preparation, how_it_is_performed, seo_title, seo_description, status, verified, last_verified_at, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: medical_knowledge_departments; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.medical_knowledge_departments (id, medical_knowledge_id, department_id, created_at) FROM stdin;
\.


--
-- Data for Name: medical_knowledge_guides; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.medical_knowledge_guides (id, medical_knowledge_id, guide_id, created_at) FROM stdin;
\.


--
-- Data for Name: opd_schedule_slots; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.opd_schedule_slots (id, opd_schedule_id, day_of_week, start_time, end_time, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: opd_schedules; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.opd_schedules (id, slug, hospital_id, department_id, doctor_affiliation_id, title, registration_required, online_registration_available, notes, status, verified, last_verified_at, seo_title, seo_description, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: registration_guidance; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.registration_guidance (id, hospital_id, opd_schedule_id, registration_timing, counter_location, walk_in_allowed, online_registration_available, online_portal_url, documents_required, first_visit_instructions, follow_up_visit_instructions, patient_tips, status, verified, last_verified_at, created_at, updated_at) FROM stdin;
\.


--
-- Name: departments_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.departments_id_seq', 1, false);


--
-- Name: doctor_affiliations_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.doctor_affiliations_id_seq', 1, false);


--
-- Name: doctors_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.doctors_id_seq', 1, false);


--
-- Name: facilities_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.facilities_id_seq', 1, false);


--
-- Name: guides_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.guides_id_seq', 1, false);


--
-- Name: hospital_departments_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.hospital_departments_id_seq', 1, false);


--
-- Name: hospital_facilities_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.hospital_facilities_id_seq', 1, false);


--
-- Name: hospital_guides_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.hospital_guides_id_seq', 1, false);


--
-- Name: hospitals_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.hospitals_id_seq', 1, false);


--
-- Name: medical_knowledge_departments_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.medical_knowledge_departments_id_seq', 1, false);


--
-- Name: medical_knowledge_guides_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.medical_knowledge_guides_id_seq', 1, false);


--
-- Name: medical_knowledge_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.medical_knowledge_id_seq', 1, false);


--
-- Name: opd_schedule_slots_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.opd_schedule_slots_id_seq', 1, false);


--
-- Name: opd_schedules_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.opd_schedules_id_seq', 1, false);


--
-- Name: registration_guidance_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.registration_guidance_id_seq', 1, false);


--
-- Name: departments departments_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.departments
    ADD CONSTRAINT departments_pkey PRIMARY KEY (id);


--
-- Name: departments departments_slug_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.departments
    ADD CONSTRAINT departments_slug_unique UNIQUE (slug);


--
-- Name: doctor_affiliations doctor_affiliations_doctor_id_hospital_id_department_id_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.doctor_affiliations
    ADD CONSTRAINT doctor_affiliations_doctor_id_hospital_id_department_id_unique UNIQUE (doctor_id, hospital_id, department_id);


--
-- Name: doctor_affiliations doctor_affiliations_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.doctor_affiliations
    ADD CONSTRAINT doctor_affiliations_pkey PRIMARY KEY (id);


--
-- Name: doctors doctors_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.doctors
    ADD CONSTRAINT doctors_pkey PRIMARY KEY (id);


--
-- Name: doctors doctors_slug_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.doctors
    ADD CONSTRAINT doctors_slug_unique UNIQUE (slug);


--
-- Name: facilities facilities_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.facilities
    ADD CONSTRAINT facilities_pkey PRIMARY KEY (id);


--
-- Name: facilities facilities_slug_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.facilities
    ADD CONSTRAINT facilities_slug_unique UNIQUE (slug);


--
-- Name: guides guides_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.guides
    ADD CONSTRAINT guides_pkey PRIMARY KEY (id);


--
-- Name: guides guides_slug_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.guides
    ADD CONSTRAINT guides_slug_unique UNIQUE (slug);


--
-- Name: hospital_departments hospital_departments_hospital_id_department_id_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.hospital_departments
    ADD CONSTRAINT hospital_departments_hospital_id_department_id_unique UNIQUE (hospital_id, department_id);


--
-- Name: hospital_departments hospital_departments_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.hospital_departments
    ADD CONSTRAINT hospital_departments_pkey PRIMARY KEY (id);


--
-- Name: hospital_facilities hospital_facilities_hospital_id_facility_id_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.hospital_facilities
    ADD CONSTRAINT hospital_facilities_hospital_id_facility_id_unique UNIQUE (hospital_id, facility_id);


--
-- Name: hospital_facilities hospital_facilities_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.hospital_facilities
    ADD CONSTRAINT hospital_facilities_pkey PRIMARY KEY (id);


--
-- Name: hospital_guides hospital_guides_hospital_id_guide_id_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.hospital_guides
    ADD CONSTRAINT hospital_guides_hospital_id_guide_id_unique UNIQUE (hospital_id, guide_id);


--
-- Name: hospital_guides hospital_guides_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.hospital_guides
    ADD CONSTRAINT hospital_guides_pkey PRIMARY KEY (id);


--
-- Name: hospitals hospitals_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.hospitals
    ADD CONSTRAINT hospitals_pkey PRIMARY KEY (id);


--
-- Name: hospitals hospitals_slug_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.hospitals
    ADD CONSTRAINT hospitals_slug_unique UNIQUE (slug);


--
-- Name: medical_knowledge_departments medical_knowledge_departments_medical_knowledge_id_department_i; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.medical_knowledge_departments
    ADD CONSTRAINT medical_knowledge_departments_medical_knowledge_id_department_i UNIQUE (medical_knowledge_id, department_id);


--
-- Name: medical_knowledge_departments medical_knowledge_departments_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.medical_knowledge_departments
    ADD CONSTRAINT medical_knowledge_departments_pkey PRIMARY KEY (id);


--
-- Name: medical_knowledge_guides medical_knowledge_guides_medical_knowledge_id_guide_id_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.medical_knowledge_guides
    ADD CONSTRAINT medical_knowledge_guides_medical_knowledge_id_guide_id_unique UNIQUE (medical_knowledge_id, guide_id);


--
-- Name: medical_knowledge_guides medical_knowledge_guides_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.medical_knowledge_guides
    ADD CONSTRAINT medical_knowledge_guides_pkey PRIMARY KEY (id);


--
-- Name: medical_knowledge medical_knowledge_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.medical_knowledge
    ADD CONSTRAINT medical_knowledge_pkey PRIMARY KEY (id);


--
-- Name: medical_knowledge medical_knowledge_slug_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.medical_knowledge
    ADD CONSTRAINT medical_knowledge_slug_unique UNIQUE (slug);


--
-- Name: opd_schedule_slots opd_schedule_slots_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.opd_schedule_slots
    ADD CONSTRAINT opd_schedule_slots_pkey PRIMARY KEY (id);


--
-- Name: opd_schedules opd_schedules_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.opd_schedules
    ADD CONSTRAINT opd_schedules_pkey PRIMARY KEY (id);


--
-- Name: opd_schedules opd_schedules_slug_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.opd_schedules
    ADD CONSTRAINT opd_schedules_slug_unique UNIQUE (slug);


--
-- Name: registration_guidance registration_guidance_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.registration_guidance
    ADD CONSTRAINT registration_guidance_pkey PRIMARY KEY (id);


--
-- Name: doctor_affiliations doctor_affiliations_department_id_departments_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.doctor_affiliations
    ADD CONSTRAINT doctor_affiliations_department_id_departments_id_fk FOREIGN KEY (department_id) REFERENCES public.departments(id) ON DELETE SET NULL;


--
-- Name: doctor_affiliations doctor_affiliations_doctor_id_doctors_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.doctor_affiliations
    ADD CONSTRAINT doctor_affiliations_doctor_id_doctors_id_fk FOREIGN KEY (doctor_id) REFERENCES public.doctors(id) ON DELETE CASCADE;


--
-- Name: doctor_affiliations doctor_affiliations_hospital_id_hospitals_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.doctor_affiliations
    ADD CONSTRAINT doctor_affiliations_hospital_id_hospitals_id_fk FOREIGN KEY (hospital_id) REFERENCES public.hospitals(id) ON DELETE CASCADE;


--
-- Name: hospital_departments hospital_departments_department_id_departments_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.hospital_departments
    ADD CONSTRAINT hospital_departments_department_id_departments_id_fk FOREIGN KEY (department_id) REFERENCES public.departments(id) ON DELETE CASCADE;


--
-- Name: hospital_departments hospital_departments_hospital_id_hospitals_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.hospital_departments
    ADD CONSTRAINT hospital_departments_hospital_id_hospitals_id_fk FOREIGN KEY (hospital_id) REFERENCES public.hospitals(id) ON DELETE CASCADE;


--
-- Name: hospital_facilities hospital_facilities_facility_id_facilities_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.hospital_facilities
    ADD CONSTRAINT hospital_facilities_facility_id_facilities_id_fk FOREIGN KEY (facility_id) REFERENCES public.facilities(id) ON DELETE CASCADE;


--
-- Name: hospital_facilities hospital_facilities_hospital_id_hospitals_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.hospital_facilities
    ADD CONSTRAINT hospital_facilities_hospital_id_hospitals_id_fk FOREIGN KEY (hospital_id) REFERENCES public.hospitals(id) ON DELETE CASCADE;


--
-- Name: hospital_guides hospital_guides_guide_id_guides_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.hospital_guides
    ADD CONSTRAINT hospital_guides_guide_id_guides_id_fk FOREIGN KEY (guide_id) REFERENCES public.guides(id) ON DELETE CASCADE;


--
-- Name: hospital_guides hospital_guides_hospital_id_hospitals_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.hospital_guides
    ADD CONSTRAINT hospital_guides_hospital_id_hospitals_id_fk FOREIGN KEY (hospital_id) REFERENCES public.hospitals(id) ON DELETE CASCADE;


--
-- Name: medical_knowledge_departments medical_knowledge_departments_department_id_departments_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.medical_knowledge_departments
    ADD CONSTRAINT medical_knowledge_departments_department_id_departments_id_fk FOREIGN KEY (department_id) REFERENCES public.departments(id) ON DELETE CASCADE;


--
-- Name: medical_knowledge_departments medical_knowledge_departments_medical_knowledge_id_medical_know; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.medical_knowledge_departments
    ADD CONSTRAINT medical_knowledge_departments_medical_knowledge_id_medical_know FOREIGN KEY (medical_knowledge_id) REFERENCES public.medical_knowledge(id) ON DELETE CASCADE;


--
-- Name: medical_knowledge_guides medical_knowledge_guides_guide_id_guides_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.medical_knowledge_guides
    ADD CONSTRAINT medical_knowledge_guides_guide_id_guides_id_fk FOREIGN KEY (guide_id) REFERENCES public.guides(id) ON DELETE CASCADE;


--
-- Name: medical_knowledge_guides medical_knowledge_guides_medical_knowledge_id_medical_knowledge; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.medical_knowledge_guides
    ADD CONSTRAINT medical_knowledge_guides_medical_knowledge_id_medical_knowledge FOREIGN KEY (medical_knowledge_id) REFERENCES public.medical_knowledge(id) ON DELETE CASCADE;


--
-- Name: opd_schedule_slots opd_schedule_slots_opd_schedule_id_opd_schedules_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.opd_schedule_slots
    ADD CONSTRAINT opd_schedule_slots_opd_schedule_id_opd_schedules_id_fk FOREIGN KEY (opd_schedule_id) REFERENCES public.opd_schedules(id) ON DELETE CASCADE;


--
-- Name: opd_schedules opd_schedules_department_id_departments_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.opd_schedules
    ADD CONSTRAINT opd_schedules_department_id_departments_id_fk FOREIGN KEY (department_id) REFERENCES public.departments(id) ON DELETE SET NULL;


--
-- Name: opd_schedules opd_schedules_doctor_affiliation_id_doctor_affiliations_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.opd_schedules
    ADD CONSTRAINT opd_schedules_doctor_affiliation_id_doctor_affiliations_id_fk FOREIGN KEY (doctor_affiliation_id) REFERENCES public.doctor_affiliations(id) ON DELETE CASCADE;


--
-- Name: opd_schedules opd_schedules_hospital_id_hospitals_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.opd_schedules
    ADD CONSTRAINT opd_schedules_hospital_id_hospitals_id_fk FOREIGN KEY (hospital_id) REFERENCES public.hospitals(id) ON DELETE CASCADE;


--
-- Name: registration_guidance registration_guidance_hospital_id_hospitals_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.registration_guidance
    ADD CONSTRAINT registration_guidance_hospital_id_hospitals_id_fk FOREIGN KEY (hospital_id) REFERENCES public.hospitals(id) ON DELETE CASCADE;


--
-- Name: registration_guidance registration_guidance_opd_schedule_id_opd_schedules_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.registration_guidance
    ADD CONSTRAINT registration_guidance_opd_schedule_id_opd_schedules_id_fk FOREIGN KEY (opd_schedule_id) REFERENCES public.opd_schedules(id) ON DELETE CASCADE;


--
-- PostgreSQL database dump complete
--

\unrestrict 5YJaV9uFCpl79s47q9stMhNJFg1Pv2dxQAtZ1d2JlIEjqdEqU8b4GsXN38v3G4e

