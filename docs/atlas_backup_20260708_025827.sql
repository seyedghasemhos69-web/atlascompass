--
-- PostgreSQL database dump
--

\restrict C8lP2GGXQTchK0scRu9nowAZYTwxdt50OHFPr3Yc1JGEOiwkVqsA5ETnbx2FAo4

-- Dumped from database version 16.10
-- Dumped by pg_dump version 16.10

-- Started on 2026-07-08 02:58:27 UTC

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
-- TOC entry 4 (class 2615 OID 2200)
-- Name: public; Type: SCHEMA; Schema: -; Owner: pg_database_owner
--

CREATE SCHEMA public;


ALTER SCHEMA public OWNER TO pg_database_owner;

--
-- TOC entry 3675 (class 0 OID 0)
-- Dependencies: 4
-- Name: SCHEMA public; Type: COMMENT; Schema: -; Owner: pg_database_owner
--

COMMENT ON SCHEMA public IS 'standard public schema';


--
-- TOC entry 871 (class 1247 OID 16386)
-- Name: knowledge_type; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.knowledge_type AS ENUM (
    'LABORATORY_TEST',
    'IMAGING',
    'DIAGNOSTIC_PROCEDURE',
    'SCREENING',
    'MEASUREMENT'
);


ALTER TYPE public.knowledge_type OWNER TO postgres;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- TOC entry 222 (class 1259 OID 16437)
-- Name: departments; Type: TABLE; Schema: public; Owner: postgres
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
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    source_id integer,
    evidence_note text
);


ALTER TABLE public.departments OWNER TO postgres;

--
-- TOC entry 221 (class 1259 OID 16436)
-- Name: departments_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.departments_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.departments_id_seq OWNER TO postgres;

--
-- TOC entry 3676 (class 0 OID 0)
-- Dependencies: 221
-- Name: departments_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.departments_id_seq OWNED BY public.departments.id;


--
-- TOC entry 238 (class 1259 OID 16537)
-- Name: doctor_affiliations; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.doctor_affiliations (
    id integer NOT NULL,
    doctor_id integer NOT NULL,
    hospital_id integer NOT NULL,
    department_id integer,
    designation text NOT NULL,
    is_primary boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    verified boolean DEFAULT false NOT NULL,
    last_verified_at timestamp with time zone,
    source_id integer,
    evidence_note text
);


ALTER TABLE public.doctor_affiliations OWNER TO postgres;

--
-- TOC entry 237 (class 1259 OID 16536)
-- Name: doctor_affiliations_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.doctor_affiliations_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.doctor_affiliations_id_seq OWNER TO postgres;

--
-- TOC entry 3677 (class 0 OID 0)
-- Dependencies: 237
-- Name: doctor_affiliations_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.doctor_affiliations_id_seq OWNED BY public.doctor_affiliations.id;


--
-- TOC entry 236 (class 1259 OID 16522)
-- Name: doctors; Type: TABLE; Schema: public; Owner: postgres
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
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    source_id integer,
    evidence_note text
);


ALTER TABLE public.doctors OWNER TO postgres;

--
-- TOC entry 235 (class 1259 OID 16521)
-- Name: doctors_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.doctors_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.doctors_id_seq OWNER TO postgres;

--
-- TOC entry 3678 (class 0 OID 0)
-- Dependencies: 235
-- Name: doctors_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.doctors_id_seq OWNED BY public.doctors.id;


--
-- TOC entry 226 (class 1259 OID 16462)
-- Name: facilities; Type: TABLE; Schema: public; Owner: postgres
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
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    source_id integer,
    evidence_note text
);


ALTER TABLE public.facilities OWNER TO postgres;

--
-- TOC entry 225 (class 1259 OID 16461)
-- Name: facilities_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.facilities_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.facilities_id_seq OWNER TO postgres;

--
-- TOC entry 3679 (class 0 OID 0)
-- Dependencies: 225
-- Name: facilities_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.facilities_id_seq OWNED BY public.facilities.id;


--
-- TOC entry 218 (class 1259 OID 16413)
-- Name: guides; Type: TABLE; Schema: public; Owner: postgres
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
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    verified boolean DEFAULT false NOT NULL,
    source_id integer,
    evidence_note text
);


ALTER TABLE public.guides OWNER TO postgres;

--
-- TOC entry 217 (class 1259 OID 16412)
-- Name: guides_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.guides_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.guides_id_seq OWNER TO postgres;

--
-- TOC entry 3680 (class 0 OID 0)
-- Dependencies: 217
-- Name: guides_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.guides_id_seq OWNED BY public.guides.id;


--
-- TOC entry 224 (class 1259 OID 16452)
-- Name: hospital_departments; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.hospital_departments (
    id integer NOT NULL,
    hospital_id integer NOT NULL,
    department_id integer NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.hospital_departments OWNER TO postgres;

--
-- TOC entry 223 (class 1259 OID 16451)
-- Name: hospital_departments_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.hospital_departments_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.hospital_departments_id_seq OWNER TO postgres;

--
-- TOC entry 3681 (class 0 OID 0)
-- Dependencies: 223
-- Name: hospital_departments_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.hospital_departments_id_seq OWNED BY public.hospital_departments.id;


--
-- TOC entry 228 (class 1259 OID 16477)
-- Name: hospital_facilities; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.hospital_facilities (
    id integer NOT NULL,
    hospital_id integer NOT NULL,
    facility_id integer NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.hospital_facilities OWNER TO postgres;

--
-- TOC entry 227 (class 1259 OID 16476)
-- Name: hospital_facilities_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.hospital_facilities_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.hospital_facilities_id_seq OWNER TO postgres;

--
-- TOC entry 3682 (class 0 OID 0)
-- Dependencies: 227
-- Name: hospital_facilities_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.hospital_facilities_id_seq OWNED BY public.hospital_facilities.id;


--
-- TOC entry 220 (class 1259 OID 16427)
-- Name: hospital_guides; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.hospital_guides (
    id integer NOT NULL,
    hospital_id integer NOT NULL,
    guide_id integer NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.hospital_guides OWNER TO postgres;

--
-- TOC entry 219 (class 1259 OID 16426)
-- Name: hospital_guides_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.hospital_guides_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.hospital_guides_id_seq OWNER TO postgres;

--
-- TOC entry 3683 (class 0 OID 0)
-- Dependencies: 219
-- Name: hospital_guides_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.hospital_guides_id_seq OWNED BY public.hospital_guides.id;


--
-- TOC entry 246 (class 1259 OID 16700)
-- Name: hospital_sources; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.hospital_sources (
    id integer NOT NULL,
    hospital_id integer NOT NULL,
    display_name text NOT NULL,
    type text NOT NULL,
    url_or_contact text,
    active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.hospital_sources OWNER TO postgres;

--
-- TOC entry 245 (class 1259 OID 16699)
-- Name: hospital_sources_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.hospital_sources_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.hospital_sources_id_seq OWNER TO postgres;

--
-- TOC entry 3684 (class 0 OID 0)
-- Dependencies: 245
-- Name: hospital_sources_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.hospital_sources_id_seq OWNED BY public.hospital_sources.id;


--
-- TOC entry 216 (class 1259 OID 16398)
-- Name: hospitals; Type: TABLE; Schema: public; Owner: postgres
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
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    source_id integer,
    evidence_note text
);


ALTER TABLE public.hospitals OWNER TO postgres;

--
-- TOC entry 215 (class 1259 OID 16397)
-- Name: hospitals_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.hospitals_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.hospitals_id_seq OWNER TO postgres;

--
-- TOC entry 3685 (class 0 OID 0)
-- Dependencies: 215
-- Name: hospitals_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.hospitals_id_seq OWNED BY public.hospitals.id;


--
-- TOC entry 230 (class 1259 OID 16487)
-- Name: medical_knowledge; Type: TABLE; Schema: public; Owner: postgres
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


ALTER TABLE public.medical_knowledge OWNER TO postgres;

--
-- TOC entry 232 (class 1259 OID 16502)
-- Name: medical_knowledge_departments; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.medical_knowledge_departments (
    id integer NOT NULL,
    medical_knowledge_id integer NOT NULL,
    department_id integer NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.medical_knowledge_departments OWNER TO postgres;

--
-- TOC entry 231 (class 1259 OID 16501)
-- Name: medical_knowledge_departments_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.medical_knowledge_departments_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.medical_knowledge_departments_id_seq OWNER TO postgres;

--
-- TOC entry 3686 (class 0 OID 0)
-- Dependencies: 231
-- Name: medical_knowledge_departments_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.medical_knowledge_departments_id_seq OWNED BY public.medical_knowledge_departments.id;


--
-- TOC entry 234 (class 1259 OID 16512)
-- Name: medical_knowledge_guides; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.medical_knowledge_guides (
    id integer NOT NULL,
    medical_knowledge_id integer NOT NULL,
    guide_id integer NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.medical_knowledge_guides OWNER TO postgres;

--
-- TOC entry 233 (class 1259 OID 16511)
-- Name: medical_knowledge_guides_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.medical_knowledge_guides_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.medical_knowledge_guides_id_seq OWNER TO postgres;

--
-- TOC entry 3687 (class 0 OID 0)
-- Dependencies: 233
-- Name: medical_knowledge_guides_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.medical_knowledge_guides_id_seq OWNED BY public.medical_knowledge_guides.id;


--
-- TOC entry 229 (class 1259 OID 16486)
-- Name: medical_knowledge_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.medical_knowledge_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.medical_knowledge_id_seq OWNER TO postgres;

--
-- TOC entry 3688 (class 0 OID 0)
-- Dependencies: 229
-- Name: medical_knowledge_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.medical_knowledge_id_seq OWNED BY public.medical_knowledge.id;


--
-- TOC entry 242 (class 1259 OID 16568)
-- Name: opd_schedule_slots; Type: TABLE; Schema: public; Owner: postgres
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


ALTER TABLE public.opd_schedule_slots OWNER TO postgres;

--
-- TOC entry 241 (class 1259 OID 16567)
-- Name: opd_schedule_slots_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.opd_schedule_slots_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.opd_schedule_slots_id_seq OWNER TO postgres;

--
-- TOC entry 3689 (class 0 OID 0)
-- Dependencies: 241
-- Name: opd_schedule_slots_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.opd_schedule_slots_id_seq OWNED BY public.opd_schedule_slots.id;


--
-- TOC entry 240 (class 1259 OID 16551)
-- Name: opd_schedules; Type: TABLE; Schema: public; Owner: postgres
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
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    source_id integer,
    evidence_note text
);


ALTER TABLE public.opd_schedules OWNER TO postgres;

--
-- TOC entry 239 (class 1259 OID 16550)
-- Name: opd_schedules_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.opd_schedules_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.opd_schedules_id_seq OWNER TO postgres;

--
-- TOC entry 3690 (class 0 OID 0)
-- Dependencies: 239
-- Name: opd_schedules_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.opd_schedules_id_seq OWNED BY public.opd_schedules.id;


--
-- TOC entry 244 (class 1259 OID 16579)
-- Name: registration_guidance; Type: TABLE; Schema: public; Owner: postgres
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
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    source_id integer,
    evidence_note text
);


ALTER TABLE public.registration_guidance OWNER TO postgres;

--
-- TOC entry 243 (class 1259 OID 16578)
-- Name: registration_guidance_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.registration_guidance_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.registration_guidance_id_seq OWNER TO postgres;

--
-- TOC entry 3691 (class 0 OID 0)
-- Dependencies: 243
-- Name: registration_guidance_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.registration_guidance_id_seq OWNED BY public.registration_guidance.id;


--
-- TOC entry 3355 (class 2604 OID 16440)
-- Name: departments id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.departments ALTER COLUMN id SET DEFAULT nextval('public.departments_id_seq'::regclass);


--
-- TOC entry 3383 (class 2604 OID 16540)
-- Name: doctor_affiliations id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.doctor_affiliations ALTER COLUMN id SET DEFAULT nextval('public.doctor_affiliations_id_seq'::regclass);


--
-- TOC entry 3378 (class 2604 OID 16525)
-- Name: doctors id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.doctors ALTER COLUMN id SET DEFAULT nextval('public.doctors_id_seq'::regclass);


--
-- TOC entry 3362 (class 2604 OID 16465)
-- Name: facilities id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.facilities ALTER COLUMN id SET DEFAULT nextval('public.facilities_id_seq'::regclass);


--
-- TOC entry 3348 (class 2604 OID 16416)
-- Name: guides id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.guides ALTER COLUMN id SET DEFAULT nextval('public.guides_id_seq'::regclass);


--
-- TOC entry 3360 (class 2604 OID 16455)
-- Name: hospital_departments id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.hospital_departments ALTER COLUMN id SET DEFAULT nextval('public.hospital_departments_id_seq'::regclass);


--
-- TOC entry 3367 (class 2604 OID 16480)
-- Name: hospital_facilities id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.hospital_facilities ALTER COLUMN id SET DEFAULT nextval('public.hospital_facilities_id_seq'::regclass);


--
-- TOC entry 3353 (class 2604 OID 16430)
-- Name: hospital_guides id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.hospital_guides ALTER COLUMN id SET DEFAULT nextval('public.hospital_guides_id_seq'::regclass);


--
-- TOC entry 3405 (class 2604 OID 16703)
-- Name: hospital_sources id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.hospital_sources ALTER COLUMN id SET DEFAULT nextval('public.hospital_sources_id_seq'::regclass);


--
-- TOC entry 3343 (class 2604 OID 16401)
-- Name: hospitals id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.hospitals ALTER COLUMN id SET DEFAULT nextval('public.hospitals_id_seq'::regclass);


--
-- TOC entry 3369 (class 2604 OID 16490)
-- Name: medical_knowledge id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.medical_knowledge ALTER COLUMN id SET DEFAULT nextval('public.medical_knowledge_id_seq'::regclass);


--
-- TOC entry 3374 (class 2604 OID 16505)
-- Name: medical_knowledge_departments id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.medical_knowledge_departments ALTER COLUMN id SET DEFAULT nextval('public.medical_knowledge_departments_id_seq'::regclass);


--
-- TOC entry 3376 (class 2604 OID 16515)
-- Name: medical_knowledge_guides id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.medical_knowledge_guides ALTER COLUMN id SET DEFAULT nextval('public.medical_knowledge_guides_id_seq'::regclass);


--
-- TOC entry 3395 (class 2604 OID 16571)
-- Name: opd_schedule_slots id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.opd_schedule_slots ALTER COLUMN id SET DEFAULT nextval('public.opd_schedule_slots_id_seq'::regclass);


--
-- TOC entry 3388 (class 2604 OID 16554)
-- Name: opd_schedules id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.opd_schedules ALTER COLUMN id SET DEFAULT nextval('public.opd_schedules_id_seq'::regclass);


--
-- TOC entry 3398 (class 2604 OID 16582)
-- Name: registration_guidance id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.registration_guidance ALTER COLUMN id SET DEFAULT nextval('public.registration_guidance_id_seq'::regclass);


--
-- TOC entry 3645 (class 0 OID 16437)
-- Dependencies: 222
-- Data for Name: departments; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.departments (id, slug, name, summary, overview, what_it_treats, common_symptoms, when_to_visit, common_procedures, seo_title, seo_description, status, verified, last_verified_at, created_at, updated_at, source_id, evidence_note) FROM stdin;
1	cardiology	Cardiology	Diagnosis and treatment of heart and blood vessel disorders, including heart attacks, arrhythmias, and heart failure.	The Cardiology department specialises in the medical management of heart disease. Cardiologists evaluate, diagnose, and treat a wide spectrum of conditions affecting the heart and circulatory system — from hypertension and coronary artery disease to complex valve disorders and congenital heart conditions. The department works closely with cardiac surgeons for cases requiring surgical intervention.	Coronary artery disease, heart failure, hypertension, arrhythmias, valvular heart disease, congenital heart defects, cardiomyopathy, pericarditis, peripheral artery disease	Chest pain or pressure, shortness of breath, palpitations (irregular or rapid heartbeat), swelling in legs or ankles, dizziness or fainting, fatigue on exertion	Visit Cardiology if you experience chest pain or tightness (especially during activity), unexplained shortness of breath, persistent palpitations, a family history of early heart disease, or if your GP has detected a heart murmur or abnormal ECG.	ECG (electrocardiogram), Echocardiogram, Stress test (TMT), Cardiac catheterisation, Coronary angiography, Angioplasty & stenting, Holter monitoring, Pacemaker implantation	Cardiology Department – Heart Disease Diagnosis & Treatment	Learn what the Cardiology department treats, common heart conditions, symptoms to watch for, and when to seek a cardiologist in India.	published	t	2025-01-15 00:00:00+00	2026-07-06 10:14:59.887921+00	2026-07-06 10:14:59.887921+00	\N	\N
2	oncology	Oncology	Comprehensive cancer care including diagnosis, chemotherapy, targeted therapy, immunotherapy, and survivorship support.	The Oncology department provides end-to-end cancer care — from early detection and staging through active treatment and long-term follow-up. Medical oncologists work in multi-disciplinary tumour boards alongside surgical oncologists, radiation oncologists, pathologists, and palliative care specialists to design personalised treatment plans for each patient.	Breast cancer, lung cancer, colorectal cancer, leukaemia, lymphoma, head and neck cancers, gynaecological cancers, prostate cancer, stomach cancer, liver cancer	Unexplained weight loss, persistent fatigue, a new or changing lump, unexplained bleeding, persistent cough or hoarseness, difficulty swallowing, changes in bowel or bladder habits	Seek oncology consultation if a biopsy or imaging has confirmed or strongly suggests cancer, if you are at high genetic risk (BRCA mutation, strong family history), or if your GP refers you for cancer staging or a second opinion.	Biopsy, PET-CT scan, Chemotherapy infusion, Targeted therapy, Immunotherapy, Bone marrow biopsy, Tumour marker blood tests, Port-a-cath placement	Oncology Department – Cancer Diagnosis & Treatment in India	Understand what the Oncology department treats, common cancer symptoms, and what to expect from cancer care at leading Indian hospitals.	published	t	2025-01-20 00:00:00+00	2026-07-06 10:14:59.892376+00	2026-07-06 10:14:59.892376+00	\N	\N
3	neurology	Neurology	Diagnosis and management of disorders of the brain, spinal cord, nerves, and muscles.	The Neurology department evaluates and treats conditions affecting the nervous system — central (brain and spinal cord) and peripheral (nerves and muscles). Neurologists use a combination of clinical assessment, neuroimaging, and electrophysiology to diagnose complex conditions and plan medical management. Surgical cases are referred to the allied Neurosurgery team.	Stroke, epilepsy, migraine, Parkinson's disease, multiple sclerosis, dementia and Alzheimer's disease, Guillain-Barré syndrome, neuropathy, myasthenia gravis, brain tumours (medical management)	Sudden weakness or numbness on one side of the body, severe or unusual headache, seizures, memory loss, tremors, difficulty speaking or understanding speech, vision changes, loss of balance or coordination	See a neurologist for new or worsening headaches, unexplained seizures, persistent dizziness or vertigo, memory problems, movement disorders, or after a stroke or TIA (mini-stroke).	MRI brain and spine, CT scan, EEG (electroencephalogram), Nerve conduction study / EMG, Lumbar puncture (spinal tap), Carotid Doppler ultrasound, Botulinum toxin injections for migraine	Neurology Department – Brain & Nervous System Disorders	Find out what Neurology treats, symptoms that warrant a neurologist visit, and common neurological procedures at Indian hospitals.	published	t	2025-02-01 00:00:00+00	2026-07-06 10:14:59.897547+00	2026-07-06 10:14:59.897547+00	\N	\N
4	orthopaedics	Orthopaedics	Surgical and non-surgical treatment of bone, joint, ligament, tendon, and muscle conditions.	The Orthopaedics department (also written Orthopedics) addresses the full spectrum of musculoskeletal problems — from sports injuries and fractures to degenerative joint disease and spinal disorders. Treatment options span physiotherapy, injections, and minimally invasive arthroscopic procedures through to major reconstructive surgery such as joint replacement.	Fractures, dislocations, osteoarthritis, rheumatoid arthritis (joint aspects), rotator cuff tears, ACL/meniscus injuries, slipped disc, scoliosis, osteoporosis-related fractures, club foot, carpal tunnel syndrome	Joint pain or swelling, reduced range of motion, back or neck pain, deformity of a limb, numbness or tingling in hands or feet, difficulty walking, pain after injury	Consult Orthopaedics for persistent joint or back pain not responding to conservative treatment, after a fracture or major joint injury, for pre- and post-operative care, or when physiotherapy alone is insufficient.	X-ray, MRI, Arthroscopy (knee, shoulder), Total knee / hip replacement, Fracture fixation (ORIF), Spinal fusion, Platelet-rich plasma (PRP) injection, Physiotherapy planning	Orthopaedics Department – Bone, Joint & Musculoskeletal Care	Learn about Orthopaedics, common bone and joint conditions treated, when to see an orthopaedic surgeon, and what procedures to expect.	published	t	2025-02-10 00:00:00+00	2026-07-06 10:14:59.900569+00	2026-07-06 10:14:59.900569+00	\N	\N
5	general-medicine	General Medicine	Comprehensive adult medical care covering diagnosis and management of common and complex internal medicine conditions.	The General Medicine (Internal Medicine) department serves as the primary point of contact for adult patients presenting with undifferentiated or multi-system illness. Physicians manage a wide range of acute and chronic conditions, coordinate care across specialties, and provide pre-operative medical clearance. For many patients, general medicine is the gateway to more specialised care.	Fever and infections (typhoid, malaria, dengue, tuberculosis), diabetes mellitus, hypertension, thyroid disorders, anaemia, chronic kidney disease, liver disorders, respiratory infections, autoimmune conditions	Prolonged fever, unexplained fatigue or weight loss, excessive thirst or urination, persistent cough, jaundice, swollen lymph nodes, high blood pressure, elevated blood sugar	See General Medicine for any new illness without a clear cause, routine follow-up for chronic conditions, health check-ups, or when you are unsure which specialist to consult.	Complete blood count, Comprehensive metabolic panel, Thyroid function tests, HbA1c, Urine analysis, Chest X-ray, Blood pressure monitoring, Electrocardiogram	General Medicine Department – Adult Internal Medicine in India	Understand what General Medicine (Internal Medicine) treats, common conditions managed, and when to see a general physician at an Indian hospital.	published	t	2025-01-25 00:00:00+00	2026-07-06 10:14:59.905273+00	2026-07-06 10:14:59.905273+00	\N	\N
6	obstetrics-gynaecology	Obstetrics & Gynaecology	Complete women's reproductive health care from preconception and pregnancy through to menopause and gynaecological surgery.	The Obstetrics & Gynaecology (OB/GYN) department provides comprehensive care for women across all life stages. Obstetricians manage pregnancy, labour, and delivery, while gynaecologists address conditions of the female reproductive system. The department offers routine screenings, fertility consultations, high-risk pregnancy management, and minimally invasive gynaecological surgery.	Pregnancy and antenatal care, high-risk pregnancy, polycystic ovary syndrome (PCOS), endometriosis, uterine fibroids, cervical and ovarian cancer, menstrual disorders, infertility, menopause management, pelvic floor disorders	Missed or irregular periods, pelvic pain or pressure, abnormal vaginal discharge or bleeding, difficulty conceiving, morning sickness, symptoms of menopause (hot flushes, mood changes)	Visit OB/GYN for pregnancy confirmation and antenatal booking, routine cervical smear (Pap test), evaluation of menstrual irregularities, pelvic pain, fertility concerns, or contraception advice.	Antenatal ultrasound, Pap smear, Colposcopy, Hysteroscopy, Laparoscopy, Amniocentesis, Normal and caesarean delivery, D&C (dilation and curettage), IUD insertion	Obstetrics & Gynaecology – Women's Health in India	Explore OB/GYN services in India — pregnancy care, gynaecological conditions, when to see a gynaecologist, and common women's health procedures.	published	t	2025-02-15 00:00:00+00	2026-07-06 10:14:59.908806+00	2026-07-06 10:14:59.908806+00	\N	\N
7	emergency-medicine	Emergency Medicine	24/7 immediate assessment and stabilisation of life-threatening and acute conditions.	The Emergency Medicine department (Emergency & Trauma Centre) provides round-the-clock care for patients arriving with acute, time-sensitive illness or injury. Emergency physicians are trained to rapidly assess, resuscitate, and stabilise patients before arranging definitive inpatient or operative care. The department operates a triage system so that the most critically ill are seen first.	Chest pain and suspected heart attack (STEMI), stroke, major trauma and road accidents, breathing difficulty, severe allergic reaction (anaphylaxis), poisoning and overdose, high fever with altered consciousness, burns, major fractures, obstetric emergencies	Sudden severe chest pain, difficulty breathing, loss of consciousness, profuse bleeding, inability to move a limb, severe abdominal pain, high fever with confusion, signs of stroke (FAST: Face drooping, Arm weakness, Speech difficulty, Time to call)	Go directly to Emergency for any condition you believe is immediately life-threatening. Do not call for an appointment — present directly and inform the triage nurse of your chief complaint.	Triage assessment, IV cannulation and fluid resuscitation, ECG and cardiac monitoring, Trauma FAST ultrasound, Intubation and ventilation, Fracture splinting and X-ray, Wound suturing, Blood tests and point-of-care diagnostics	Emergency Medicine – 24/7 Emergency Care in India	Learn about emergency department triage, what conditions are treated in Emergency Medicine, and when to go to the emergency room in India.	published	t	2025-03-01 00:00:00+00	2026-07-06 10:14:59.911613+00	2026-07-06 10:14:59.911613+00	\N	\N
8	gastroenterology	Gastroenterology	Diagnosis and management of digestive system disorders including the oesophagus, stomach, intestines, liver, and pancreas.	The Gastroenterology department specialises in conditions of the gastrointestinal (GI) tract and related organs — liver, gallbladder, and pancreas. Gastroenterologists perform both medical management and endoscopic procedures. The department works closely with GI surgeons and hepatologists for cases requiring surgery or liver transplantation.	Gastroesophageal reflux disease (GERD), peptic ulcer disease, irritable bowel syndrome (IBS), inflammatory bowel disease (Crohn's disease, ulcerative colitis), liver cirrhosis, hepatitis B and C, pancreatitis, gallstones, colorectal cancer screening	Persistent heartburn or acid reflux, abdominal pain or bloating, blood in stool, change in bowel habits, nausea and vomiting, jaundice (yellowing of skin or eyes), unexplained weight loss, difficulty swallowing	See Gastroenterology for heartburn not controlled by over-the-counter medication, rectal bleeding, persistent abdominal pain, abnormal liver function tests, jaundice, or for colonoscopy screening if you are over 45 or have a family history of bowel cancer.	Upper GI endoscopy (gastroscopy), Colonoscopy, ERCP (endoscopic retrograde cholangiopancreatography), Liver biopsy, Abdominal ultrasound, H. pylori breath test, Capsule endoscopy, Fibroscan (liver stiffness test)	Gastroenterology Department – Digestive Health in India	Find out what Gastroenterology treats, when to see a gastroenterologist, and common digestive procedures at Indian hospitals.	published	t	2025-02-20 00:00:00+00	2026-07-06 10:14:59.914797+00	2026-07-06 10:14:59.914797+00	\N	\N
\.


--
-- TOC entry 3661 (class 0 OID 16537)
-- Dependencies: 238
-- Data for Name: doctor_affiliations; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.doctor_affiliations (id, doctor_id, hospital_id, department_id, designation, is_primary, created_at, updated_at, verified, last_verified_at, source_id, evidence_note) FROM stdin;
2	1	5	1	Visiting Senior Consultant Cardiologist	f	2026-07-06 10:15:00.583468+00	2026-07-06 10:15:00.583468+00	f	\N	\N	\N
3	2	2	1	Consultant Cardiologist	t	2026-07-06 10:15:00.586303+00	2026-07-06 10:15:00.586303+00	f	\N	\N	\N
4	2	7	1	Consulting Cardiologist	f	2026-07-06 10:15:00.725652+00	2026-07-06 10:15:00.725652+00	f	\N	\N	\N
5	3	5	1	Director & Head of Cardiology	t	2026-07-06 10:15:00.892703+00	2026-07-06 10:15:00.892703+00	f	\N	\N	\N
6	3	1	1	Senior Consultant Cardiologist	f	2026-07-06 10:15:00.896564+00	2026-07-06 10:15:00.896564+00	f	\N	\N	\N
7	4	9	2	Senior Consultant Medical Oncologist	t	2026-07-06 10:15:00.899715+00	2026-07-06 10:15:00.899715+00	f	\N	\N	\N
8	4	1	2	Visiting Oncologist	f	2026-07-06 10:15:00.902831+00	2026-07-06 10:15:00.902831+00	f	\N	\N	\N
9	4	8	2	Visiting Senior Consultant Oncologist	f	2026-07-06 10:15:00.908779+00	2026-07-06 10:15:00.908779+00	f	\N	\N	\N
10	5	3	2	Consultant Medical Oncologist	t	2026-07-06 10:15:00.911583+00	2026-07-06 10:15:00.911583+00	f	\N	\N	\N
11	5	9	2	Visiting Consultant Oncologist	f	2026-07-06 10:15:00.914317+00	2026-07-06 10:15:00.914317+00	f	\N	\N	\N
12	6	9	2	Consultant Radiation Oncologist	f	2026-07-06 10:15:00.918113+00	2026-07-06 10:15:00.918113+00	f	\N	\N	\N
13	6	1	2	Visiting Radiation Oncologist	t	2026-07-06 10:15:00.921389+00	2026-07-06 10:15:00.921389+00	f	\N	\N	\N
14	7	2	3	Senior Consultant Neurologist	t	2026-07-06 10:15:00.924127+00	2026-07-06 10:15:00.924127+00	f	\N	\N	\N
15	7	7	3	Consulting Senior Neurologist	f	2026-07-06 10:15:00.926408+00	2026-07-06 10:15:00.926408+00	f	\N	\N	\N
16	8	3	3	Consultant Neurologist	t	2026-07-06 10:15:00.929396+00	2026-07-06 10:15:00.929396+00	f	\N	\N	\N
17	8	6	3	Visiting Consultant Neurologist	f	2026-07-06 10:15:00.931767+00	2026-07-06 10:15:00.931767+00	f	\N	\N	\N
18	9	2	4	Senior Consultant Orthopaedic Surgeon	t	2026-07-06 10:15:00.934153+00	2026-07-06 10:15:00.934153+00	f	\N	\N	\N
19	9	4	4	Visiting Orthopaedic Surgeon	f	2026-07-06 10:15:00.936673+00	2026-07-06 10:15:00.936673+00	f	\N	\N	\N
20	10	4	4	Consultant Orthopaedic & Spine Surgeon	t	2026-07-06 10:15:00.940787+00	2026-07-06 10:15:00.940787+00	f	\N	\N	\N
21	10	7	4	Visiting Spine Surgeon	f	2026-07-06 10:15:00.945707+00	2026-07-06 10:15:00.945707+00	f	\N	\N	\N
22	11	4	5	Consultant Physician	t	2026-07-06 10:15:00.948924+00	2026-07-06 10:15:00.948924+00	f	\N	\N	\N
23	12	6	5	Senior Consultant Physician	t	2026-07-06 10:15:00.954094+00	2026-07-06 10:15:00.954094+00	f	\N	\N	\N
24	12	3	5	Visiting Senior Physician	f	2026-07-06 10:15:00.957195+00	2026-07-06 10:15:00.957195+00	f	\N	\N	\N
25	13	4	6	Senior Consultant Obstetrician & Gynaecologist	t	2026-07-06 10:15:00.961628+00	2026-07-06 10:15:00.961628+00	f	\N	\N	\N
26	13	7	6	Visiting Senior Gynaecologist	f	2026-07-06 10:15:00.970633+00	2026-07-06 10:15:00.970633+00	f	\N	\N	\N
27	14	6	6	Consultant Gynaecologist	t	2026-07-06 10:15:00.975563+00	2026-07-06 10:15:00.975563+00	f	\N	\N	\N
28	15	3	7	Emergency Medicine Specialist	t	2026-07-06 10:15:00.97904+00	2026-07-06 10:15:00.97904+00	f	\N	\N	\N
29	16	8	7	Emergency Physician	t	2026-07-06 10:15:00.982869+00	2026-07-06 10:15:00.982869+00	f	\N	\N	\N
30	16	1	7	Visiting Emergency Physician	f	2026-07-06 10:15:00.985388+00	2026-07-06 10:15:00.985388+00	f	\N	\N	\N
31	17	8	8	Senior Consultant Gastroenterologist	t	2026-07-06 10:15:00.987818+00	2026-07-06 10:15:00.987818+00	f	\N	\N	\N
32	17	5	8	Visiting Senior Gastroenterologist	f	2026-07-06 10:15:00.990645+00	2026-07-06 10:15:00.990645+00	f	\N	\N	\N
33	18	6	8	Consultant Gastroenterologist	t	2026-07-06 10:15:00.993495+00	2026-07-06 10:15:00.993495+00	f	\N	\N	\N
1	1	1	1	Senior Consultant Cardiologist	t	2026-07-06 10:15:00.580463+00	2026-07-07 03:12:21.331+00	t	2026-07-07 10:00:00+00	\N	\N
\.


--
-- TOC entry 3659 (class 0 OID 16522)
-- Dependencies: 236
-- Data for Name: doctors; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.doctors (id, slug, name, qualification, designation, short_bio, languages, experience_years, seo_title, seo_description, status, verified, last_verified_at, created_at, updated_at, source_id, evidence_note) FROM stdin;
1	dr-priya-mehta	Dr. Priya Mehta	MBBS, MD (Cardiology), DM (Cardiology), FACC	Senior Consultant Cardiologist	Dr. Priya Mehta is a senior interventional cardiologist with over 18 years of experience in managing coronary artery disease, complex angioplasty, and heart failure. She trained at AIIMS New Delhi and completed her fellowship in interventional cardiology at the Cleveland Clinic, USA. She is a Fellow of the American College of Cardiology (FACC) and has authored over 40 peer-reviewed publications.	English, Hindi, Gujarati	18	\N	\N	published	t	2025-01-15 00:00:00+00	2026-07-06 10:14:59.989983+00	2026-07-06 10:14:59.989983+00	\N	\N
2	dr-rajesh-kumar	Dr. Rajesh Kumar	MBBS, MD, DM (Cardiology), DNB (Cardiology)	Consultant Cardiologist	Dr. Rajesh Kumar is a cardiologist specialising in non-invasive cardiac imaging, echocardiography, and management of valvular heart disease. He trained at Maulana Azad Medical College, Delhi, and completed his DM in Cardiology from SGPGIMS, Lucknow. With 12 years of clinical practice, he is experienced in managing cardiac conditions across a wide range of patient demographics.	English, Hindi	12	\N	\N	published	t	2025-02-10 00:00:00+00	2026-07-06 10:14:59.995259+00	2026-07-06 10:14:59.995259+00	\N	\N
3	dr-arjun-kapoor	Dr. Arjun Kapoor	MBBS, MD, DM (Cardiology), FACC, FESC	Director & Head of Department – Cardiology	Dr. Arjun Kapoor is a highly decorated interventional cardiologist with 25 years of experience, specialising in complex coronary interventions, structural heart disease, and TAVR (transcatheter aortic valve replacement). He is a Fellow of the American College of Cardiology (FACC) and the European Society of Cardiology (FESC), and has trained cardiologists across India and Southeast Asia.	English, Hindi, Punjabi	25	\N	\N	published	t	2025-01-20 00:00:00+00	2026-07-06 10:14:59.999532+00	2026-07-06 10:14:59.999532+00	\N	\N
4	dr-anita-sharma	Dr. Anita Sharma	MBBS, MD (Oncology), DM (Medical Oncology)	Senior Consultant Medical Oncologist	Dr. Anita Sharma is a medical oncologist with 16 years of experience in the treatment of breast cancer, lung cancer, and gastrointestinal malignancies. She trained at Tata Memorial Hospital, Mumbai, and has expertise in precision oncology, targeted therapy, and immunotherapy protocols. She leads the breast cancer tumour board at her primary institution.	English, Hindi, Marathi	16	\N	\N	published	t	2025-01-25 00:00:00+00	2026-07-06 10:15:00.002526+00	2026-07-06 10:15:00.002526+00	\N	\N
5	dr-vikram-singh	Dr. Vikram Singh	MBBS, MD, DM (Oncology), MRCP (UK)	Consultant Medical Oncologist	Dr. Vikram Singh is a medical oncologist specialising in haematological malignancies — leukaemia, lymphoma, and myeloma — as well as solid tumours. He trained at AIIMS Delhi and completed his MRCP from the Royal College of Physicians, UK. He has 14 years of clinical experience and is an active researcher in bone marrow transplantation protocols.	English, Hindi	14	\N	\N	published	t	2025-02-01 00:00:00+00	2026-07-06 10:15:00.005345+00	2026-07-06 10:15:00.005345+00	\N	\N
6	dr-nalini-subramanian	Dr. Nalini Subramanian	MBBS, MD (Radiation Oncology), FRCR (UK), DNB	Consultant Radiation Oncologist	Dr. Nalini Subramanian is a radiation oncologist with 13 years of experience in stereotactic radiosurgery, IMRT, and brachytherapy for head and neck, breast, and gynaecological cancers. She completed her FRCR from the Royal College of Radiologists, UK, and has been instrumental in implementing stereotactic body radiotherapy (SBRT) programmes at two major cancer centres.	English, Tamil, Hindi	13	\N	\N	published	t	2025-02-05 00:00:00+00	2026-07-06 10:15:00.008881+00	2026-07-06 10:15:00.008881+00	\N	\N
7	dr-sunita-rao	Dr. Sunita Rao	MBBS, MD (Neurology), DM (Neurology), FIAN	Senior Consultant Neurologist	Dr. Sunita Rao is a senior neurologist with 20 years of experience in stroke management, epilepsy, and movement disorders. She trained at NIMHANS, Bangalore, and is a Fellow of the Indian Academy of Neurology (FIAN). She established the stroke fast-track programme at her primary hospital and runs a dedicated movement disorder clinic for Parkinson's disease patients.	English, Kannada, Tamil, Hindi	20	\N	\N	published	t	2025-01-15 00:00:00+00	2026-07-06 10:15:00.015363+00	2026-07-06 10:15:00.015363+00	\N	\N
8	dr-arun-nair	Dr. Arun Nair	MBBS, MD (Neurology), DM (Neurology)	Consultant Neurologist	Dr. Arun Nair is a neurologist specialising in epilepsy, headache disorders, and neuroimmunological conditions such as multiple sclerosis. He trained at SCTIMST, Thiruvananthapuram, and has 10 years of clinical experience. He runs a headache clinic and is an active participant in multicentre epilepsy trials.	English, Malayalam, Hindi, Tamil	10	\N	\N	published	t	2025-02-10 00:00:00+00	2026-07-06 10:15:00.019187+00	2026-07-06 10:15:00.019187+00	\N	\N
9	dr-deepak-gupta	Dr. Deepak Gupta	MBBS, MS (Orthopaedics), MCh (Orthopaedics)	Senior Consultant Orthopaedic Surgeon	Dr. Deepak Gupta is an orthopaedic surgeon with 17 years of experience in joint replacement (hip and knee), arthroscopic surgery, and management of sports injuries. He trained at King George's Medical University, Lucknow, and completed fellowship training in joint replacement at Wrightington Hospital, UK. He has performed over 3,000 knee replacement surgeries.	English, Hindi	17	\N	\N	published	t	2025-02-15 00:00:00+00	2026-07-06 10:15:00.022222+00	2026-07-06 10:15:00.022222+00	\N	\N
10	dr-kavitha-krishnan	Dr. Kavitha Krishnan	MBBS, MS (Orthopaedics), DNB (Orthopaedics), FRCS (Orth)	Consultant Orthopaedic & Spine Surgeon	Dr. Kavitha Krishnan is an orthopaedic and spine surgeon specialising in minimally invasive spine surgery, disc prolapse, and scoliosis correction. She trained at Madras Medical College and completed her FRCS (Orth) from the Royal College of Surgeons of England. With 11 years of experience, she has been recognised for her outcomes in cervical and lumbar spine surgery.	English, Tamil, Kannada, Hindi	11	\N	\N	published	t	2025-03-01 00:00:00+00	2026-07-06 10:15:00.025339+00	2026-07-06 10:15:00.025339+00	\N	\N
11	dr-sanjay-patel	Dr. Sanjay Patel	MBBS, MD (General Medicine), DNB	Consultant Physician	Dr. Sanjay Patel is a general physician with 9 years of experience in managing complex multi-system conditions including diabetes, hypertension, infectious diseases (dengue, typhoid, malaria), and thyroid disorders. He trained at Rajiv Gandhi Government General Hospital, Chennai, and has a special interest in evidence-based tropical medicine.	English, Gujarati, Hindi	9	\N	\N	published	t	2025-02-20 00:00:00+00	2026-07-06 10:15:00.028365+00	2026-07-06 10:15:00.028365+00	\N	\N
12	dr-meena-joshi	Dr. Meena Joshi	MBBS, MD (General Medicine), FRCP (Edinburgh)	Senior Consultant Physician	Dr. Meena Joshi is a senior general physician with 22 years of clinical experience, specialising in complex medical cases involving multiple chronic conditions, inpatient medicine, and pre-operative assessment. She completed her FRCP from the Royal College of Physicians of Edinburgh and previously served as Chief of General Medicine at a 500-bed Delhi hospital.	English, Hindi, Marwari	22	\N	\N	published	t	2025-01-28 00:00:00+00	2026-07-06 10:15:00.032682+00	2026-07-06 10:15:00.032682+00	\N	\N
13	dr-asha-iyer	Dr. Asha Iyer	MBBS, MS (Obstetrics & Gynaecology), MRCOG (UK), DNB	Senior Consultant Obstetrician & Gynaecologist	Dr. Asha Iyer is a senior obstetrician and gynaecologist with 19 years of experience, specialising in high-risk pregnancy, laparoscopic gynaecological surgery, and reproductive medicine. She completed her MRCOG from the Royal College of Obstetricians and Gynaecologists, UK, and has been instrumental in reducing maternal mortality rates through evidence-based obstetric protocols.	English, Tamil, Malayalam, Hindi	19	\N	\N	published	t	2025-02-15 00:00:00+00	2026-07-06 10:15:00.036455+00	2026-07-06 10:15:00.036455+00	\N	\N
14	dr-ritu-bhatia	Dr. Ritu Bhatia	MBBS, MD (Obstetrics & Gynaecology), DGO	Consultant Gynaecologist	Dr. Ritu Bhatia is a gynaecologist with 12 years of experience in PCOS management, endometriosis, infertility workup, and minimally invasive gynaecological surgery. She trained at LHMC, New Delhi, and is known for her patient-centred approach to women's reproductive health across all life stages, from adolescence through menopause.	English, Hindi, Punjabi	12	\N	\N	published	t	2025-03-01 00:00:00+00	2026-07-06 10:15:00.040593+00	2026-07-06 10:15:00.040593+00	\N	\N
15	dr-mohan-das	Dr. Mohan Das	MBBS, MD (Emergency Medicine), MRCEM (UK)	Emergency Medicine Specialist	Dr. Mohan Das is an emergency medicine specialist with 11 years of experience in trauma management, resuscitation, and emergency toxicology. He trained at Government Medical College, Kottayam, and completed his MRCEM from the Royal College of Emergency Medicine, UK. He is a certified ATLS instructor and has developed rapid-assessment protocols adopted by multiple hospital emergency departments.	English, Malayalam, Hindi, Tamil	11	\N	\N	published	t	2025-03-01 00:00:00+00	2026-07-06 10:15:00.044249+00	2026-07-06 10:15:00.044249+00	\N	\N
16	dr-kavita-reddy	Dr. Kavita Reddy	MBBS, MD (Emergency Medicine), MRCEM	Emergency Physician	Dr. Kavita Reddy is an emergency physician with 8 years of experience in paediatric emergencies, acute stroke management, and polytrauma care. She trained at Osmania Medical College, Hyderabad, and specialises in the acute care of children and adults presenting with critical illness or injury.	English, Telugu, Hindi, Kannada	8	\N	\N	published	t	2025-02-05 00:00:00+00	2026-07-06 10:15:00.04864+00	2026-07-06 10:15:00.04864+00	\N	\N
17	dr-suresh-babu	Dr. Suresh Babu	MBBS, MD (Gastroenterology), DM (Gastroenterology), FASGE	Senior Consultant Gastroenterologist	Dr. Suresh Babu is a senior gastroenterologist and hepatologist with 21 years of experience in advanced endoscopy, inflammatory bowel disease, and liver disease management. He is a Fellow of the American Society for Gastrointestinal Endoscopy (FASGE) and has performed over 10,000 endoscopic procedures. He established the inflammatory bowel disease (IBD) clinic at his primary institution.	English, Tamil, Telugu, Hindi	21	\N	\N	published	t	2025-02-20 00:00:00+00	2026-07-06 10:15:00.05201+00	2026-07-06 10:15:00.05201+00	\N	\N
18	dr-pooja-verma	Dr. Pooja Verma	MBBS, MD, DM (Gastroenterology), DNB	Consultant Gastroenterologist	Dr. Pooja Verma is a gastroenterologist with 8 years of clinical experience specialising in liver diseases (NAFLD, cirrhosis, hepatitis), pancreatic disorders, and therapeutic endoscopy. She trained at GB Pant Hospital, New Delhi, and has a particular research interest in non-alcoholic fatty liver disease (NAFLD) in the Indian population.	English, Hindi	8	\N	\N	published	t	2025-03-05 00:00:00+00	2026-07-06 10:15:00.055126+00	2026-07-06 10:15:00.055126+00	\N	\N
\.


--
-- TOC entry 3649 (class 0 OID 16462)
-- Dependencies: 226
-- Data for Name: facilities; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.facilities (id, slug, name, category, summary, overview, patient_information, seo_title, seo_description, status, verified, last_verified_at, created_at, updated_at, source_id, evidence_note) FROM stdin;
1	emergency-trauma-centre	Emergency & Trauma Centre	Emergency Services	24/7 emergency care and trauma management with dedicated triage, resuscitation bays, and on-call specialist cover.	An Emergency & Trauma Centre (ETC) is a dedicated unit providing immediate, round-the-clock care for patients arriving by walk-in or ambulance with acute medical or surgical emergencies. The centre is equipped with resuscitation bays, cardiac monitors, defibrillators, point-of-care diagnostics, and direct links to the operating theatre and ICU.	On arrival, inform the reception desk or triage nurse of your chief complaint. A triage nurse will assess your condition using a standard priority scale — the most critically ill are seen first regardless of arrival order. Bring a photo ID and, if available, any recent medical records or a list of current medications. Family members may be asked to wait in the waiting area while initial assessment takes place.	Emergency & Trauma Centre – 24/7 Emergency Care	Find out what an Emergency & Trauma Centre provides, what to expect when you arrive, and how triage works at Indian hospitals.	published	t	2025-01-15 00:00:00+00	2026-07-06 10:14:59.920524+00	2026-07-06 10:14:59.920524+00	\N	\N
2	intensive-care-unit	Intensive Care Unit (ICU)	Critical Care	High-dependency critical care unit with continuous monitoring and advanced life support for the most seriously ill patients.	The Intensive Care Unit (ICU) — also called the Critical Care Unit — provides advanced monitoring and treatment for patients whose conditions are life-threatening or require close supervision that cannot be provided on a general ward. Patients are cared for by intensivists (critical care specialists) with nurse-to-patient ratios far higher than general wards.	ICU admission is typically arranged by the treating doctor, not self-referral. Visiting hours are strictly limited to protect patient rest and infection control — usually two visitors at a time for 15–30 minutes, two to three times a day. Hand hygiene (washing or sanitising hands) is mandatory on entry and exit. Visitors should follow all instructions from nursing staff regarding protective equipment.	Intensive Care Unit (ICU) – Critical Care in Indian Hospitals	Understand what an ICU does, which patients need critical care, and what families can expect when a loved one is admitted to the ICU.	published	t	2025-01-20 00:00:00+00	2026-07-06 10:14:59.924273+00	2026-07-06 10:14:59.924273+00	\N	\N
3	blood-bank	Blood Bank	Diagnostic & Support Services	Licensed blood storage, cross-matching, and component preparation facility serving surgical, trauma, and oncology needs.	The Blood Bank collects, tests, processes, and stores blood and blood products (whole blood, packed red cells, platelets, fresh frozen plasma, cryoprecipitate). It serves elective surgical patients, trauma and emergency patients, cancer patients on chemotherapy, and those with blood disorders. All donated blood is screened for HIV, Hepatitis B, Hepatitis C, syphilis, and malaria.	For planned surgeries, blood may be cross-matched and reserved in advance. If you need to arrange donor blood, speak to the Blood Bank team — voluntary donors (family or community) are typically accepted after health screening. Patients with thalassemia or sickle cell disease requiring regular transfusions should bring their blood group card and previous transfusion records. Carry a government-issued ID for any blood-related requests.	Blood Bank – Blood Transfusion Services in India	Learn what a hospital blood bank does, how blood is tested and stored, and what patients need to know about blood transfusions in India.	published	t	2025-02-01 00:00:00+00	2026-07-06 10:14:59.927069+00	2026-07-06 10:14:59.927069+00	\N	\N
4	pharmacy	Pharmacy	Pharmacy & Dispensing	In-house dispensing pharmacy providing prescription medications, OTC products, and patient counselling.	The hospital pharmacy dispenses prescription medications for inpatients and outpatients, verifies prescriptions, advises on drug interactions, and counsels patients on correct usage, storage, and side effects. Most hospital pharmacies also stock over-the-counter (OTC) products such as wound dressings, diabetic supplies, and mobility aids.	Present your prescription (signed by the consulting doctor) and a valid hospital registration slip to the pharmacy counter. Inpatient medications are typically sent directly to the ward. Outpatients should collect their medicines before leaving the hospital to avoid a separate trip. Ask the pharmacist to explain dosage, timing, and any special instructions — do not hesitate to ask about potential side effects or interactions with medicines you already take.	Hospital Pharmacy – Prescription Dispensing in India	Find out how the hospital pharmacy works, what to bring when collecting medicines, and how pharmacists counsel patients in Indian hospitals.	published	t	2025-02-10 00:00:00+00	2026-07-06 10:14:59.93059+00	2026-07-06 10:14:59.93059+00	\N	\N
6	neonatal-icu	Neonatal ICU (NICU)	Critical Care	Specialised intensive care unit for premature and critically ill newborns, staffed by neonatologists and trained nursing teams.	The Neonatal ICU (NICU) provides intensive medical care to newborns who are premature (born before 37 weeks), low birth weight, or born with medical conditions requiring close monitoring and intervention. Equipment includes incubators, ventilators, phototherapy units, and continuous monitoring for heart rate, breathing, and oxygen saturation. Neonatologists lead the team with specially trained NICU nurses.	NICU admission is arranged by the paediatrician or obstetrician — parents do not self-refer. Visiting is typically limited to parents (and sometimes one other family member) following strict hand hygiene protocols. Kangaroo care (skin-to-skin contact) is encouraged when the baby's condition allows, as it promotes bonding and recovery. Parents should ask the neonatologist about the care plan, expected milestones, and discharge criteria. Breast milk, if available, is usually given via feeding tube — speak to the lactation consultant for support.	Neonatal ICU (NICU) – Newborn Critical Care in India	Learn what a Neonatal ICU (NICU) is, what to expect when your baby is admitted, and how families can support their premature or ill newborn.	published	t	2025-03-01 00:00:00+00	2026-07-06 10:14:59.939138+00	2026-07-06 10:14:59.939138+00	\N	\N
7	dialysis-unit	Dialysis Unit	Renal Services	Outpatient and inpatient haemodialysis and peritoneal dialysis services for patients with chronic kidney disease or acute kidney injury.	The Dialysis Unit provides renal replacement therapy for patients whose kidneys are unable to adequately filter waste products and fluid from the blood. Haemodialysis passes blood through an external machine with a dialyser (artificial kidney); peritoneal dialysis uses the peritoneal membrane of the abdomen as a natural filter. Sessions are typically 3–4 hours, three times a week, though frequency varies by patient need.	Bring your dialysis prescription, recent blood test results (urea, creatinine, electrolytes), and your hospital registration card. Wear comfortable, loose-fitting clothing that allows easy access to the arm or the dialysis access site (AV fistula, graft, or catheter). Do not apply lotion, cream, or bandages to the fistula site before arriving. Follow your nephrologist's dietary and fluid restriction advice strictly between sessions. If you experience fever, shivering, or pain at the access site, inform the dialysis nurse immediately before the session begins.	Dialysis Unit – Haemodialysis & Kidney Care in India	Understand how dialysis works, what to bring to dialysis sessions, and how to care for your dialysis access site at Indian hospitals.	published	t	2025-03-05 00:00:00+00	2026-07-06 10:14:59.942669+00	2026-07-06 10:14:59.942669+00	\N	\N
5	radiology-imaging	Radiology & Imaging	Diagnostic Services	Full-service diagnostic imaging including X-ray, CT, MRI, ultrasound, and nuclear medicine.	The Radiology & Imaging department uses medical imaging technology to diagnose and monitor disease. Radiologists interpret results and report to the referring clinician. Most hospitals offer digital X-ray (DR/CR), multi-detector CT (including cardiac CT), 1.5T or 3T MRI, colour Doppler ultrasound, fluoroscopy, DEXA (bone density), and in larger centres, PET-CT and nuclear medicine.	Bring your doctor's referral slip and any previous imaging studies (X-rays, CDs, or films) for comparison. Fasting instructions vary by procedure — typically 4–6 hours for contrast CT or MRI with contrast; ultrasound of the abdomen usually requires 4–6 hours of fasting and, for pelvic scans, a full bladder. Remove metal jewellery and inform staff if you have any metal implants (pacemaker, joint replacement, cochlear implant) before an MRI. Contrast injections are used for some scans — tell the technologist if you have kidney disease or a prior contrast reaction.	Radiology & Imaging – MRI, CT, Ultrasound, X-ray in India	Understand what Radiology & Imaging services offer, how to prepare for different scans, and what to bring for imaging appointments at Indian hospitals.	published	t	2026-07-07 08:15:33.502+00	2026-07-06 10:14:59.936271+00	2026-07-07 08:15:33.558+00	\N	\N
\.


--
-- TOC entry 3641 (class 0 OID 16413)
-- Dependencies: 218
-- Data for Name: guides; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.guides (id, slug, title, summary, content, category, status, seo_title, seo_description, last_verified_at, created_at, updated_at, verified, source_id, evidence_note) FROM stdin;
1	how-opd-registration-works	How OPD Registration Works	A step-by-step guide to registering as an outpatient at an Indian hospital — from getting your OPD card to seeing the doctor.	## What is OPD?\n\nThe Outpatient Department (OPD) is where you see a doctor without being admitted to hospital. Most consultations — first visits, follow-ups, specialist referrals — take place in the OPD.\n\n## Step 1: Arrive at the Registration Counter\n\nOn your first visit, head to the OPD Registration counter (usually near the main entrance). At most hospitals, this is open Monday–Saturday, 8 AM–2 PM, though timings vary. Arrive early — queues build up quickly in the morning.\n\n## Step 2: Get Your OPD Card\n\nPresent a government-issued photo ID (Aadhaar, PAN, passport, or voter ID). At government hospitals, a nominal registration fee (₹10–₹50) produces an OPD card with a unique patient number. At private hospitals, the process is similar but fees are higher. **Keep this card — you will need it at every visit.**\n\n## Step 3: Choose or Be Assigned a Department\n\nTell the registration staff which department or specialist you need. If you have a referral letter from your GP or another doctor, hand it over here. At large teaching hospitals (AIIMS, PGI) you will be triaged to the appropriate specialty clinic.\n\n## Step 4: Pay the Consultation Fee\n\nPay the doctor's consultation fee at the billing counter. At government hospitals this is often very low (₹30–₹100). At private hospitals, specialist fees range from ₹500 to ₹2,000+. Keep your payment receipt — you may need to show it at the department.\n\n## Step 5: Wait at the OPD Clinic\n\nProceed to the relevant department and give your OPD card and payment receipt to the department nurse or clerk. You will be called in order of the token number or appointment time. Waiting times can range from 30 minutes to several hours at busy hospitals.\n\n## Step 6: See the Doctor\n\nThe doctor will review your complaint, examine you, and may order investigations (blood tests, X-rays). Collect any prescriptions before leaving, and note the date of your next appointment or follow-up.\n\n## Tips\n\n- **Carry all previous medical records, test reports, and X-ray films** — doctors can only help you effectively if they have the full picture.\n- At busy government hospitals, consider arriving 30–60 minutes before the OPD opens.\n- Some hospitals allow online appointments — check the hospital's website or call ahead.	Registration & Navigation	published	How OPD Registration Works in India – Step-by-Step Guide	Step-by-step guide to registering at an Indian hospital OPD — what to bring, what to pay, and how to navigate the process.	2025-01-15 00:00:00+00	2026-07-06 10:14:59.946549+00	2026-07-06 10:14:59.946549+00	f	\N	\N
2	understanding-your-hospital-bill	Understanding Your Hospital Bill	A plain-language breakdown of hospital billing in India — what each charge means and how to check your bill for errors.	## Why Hospital Bills Can Be Confusing\n\nIndian hospital bills list many line items — consultation fees, room charges, investigation charges, procedure charges, pharmacy charges, and sundries. Understanding what each item means helps you verify accuracy and avoid overpaying.\n\n## Common Line Items Explained\n\n**Consultation Fee** — the doctor's fee for the appointment. At private hospitals this is separate from any procedure or investigation.\n\n**Room Charges** — daily charges for the bed (general ward, semi-private room, private room, or ICU). Rates vary widely between hospital types.\n\n**Investigation / Diagnostic Charges** — blood tests, X-rays, CT scans, MRI, ECG, and other diagnostic procedures. Each test is billed separately.\n\n**Procedure / OT Charges** — charges for any procedure performed (endoscopy, surgery, minor procedure in the ward). These often include equipment, disposables, and anaesthesia billed separately.\n\n**Pharmacy / Drug Charges** — medicines dispensed during the stay. You should receive an itemised list — check that medicines you know you received are listed and that you are not charged for items not received.\n\n**Nursing Charges** — some hospitals bill for nursing services separately from room charges.\n\n**Miscellaneous / Sundry Charges** — small consumable items (gloves, syringes, bandages). Review this line carefully as errors sometimes appear here.\n\n## How to Check Your Bill\n\n1. Request an itemised, printed bill before you make the final payment.\n2. Compare each item against the doctor's instructions, nursing notes, or investigation reports you were given.\n3. Ask for clarification on any item you do not recognise.\n4. At government hospitals, verify that rates match the officially notified rate schedule (publicly available at the billing counter).\n5. If you have health insurance (Ayushman Bharat, CGHS, private insurance), ensure the insurer's pre-authorised package price is honoured.\n\n## Your Rights\n\nYou have the right to an itemised bill. You have the right to question any charge. Hospitals are required by NABH and state government guidelines to display rate cards. Do not hesitate to speak to the billing manager if you find a discrepancy.	Billing & Finance	published	Understanding Your Hospital Bill in India – Patient Guide	Learn what each charge on an Indian hospital bill means, how to spot errors, and your rights as a patient when disputing a bill.	2025-01-20 00:00:00+00	2026-07-06 10:14:59.952054+00	2026-07-06 10:14:59.952054+00	f	\N	\N
3	what-to-bring-for-first-visit	What to Bring to Your First Hospital Visit	A practical checklist of documents, records, and items to bring when visiting a hospital for the first time.	## Identity Documents\n\n- **Government-issued photo ID** (Aadhaar card, PAN card, voter ID, or passport) — required for registration at almost every hospital.\n- **Health insurance card** (if applicable) — CGHS book, ECHS card, ESI card, or private insurance card. For cashless claims, your insurer may need to pre-authorise admission.\n\n## Medical Records\n\n- **Previous consultation summaries or discharge summaries** — especially from your GP or a hospital you visited recently for the same complaint.\n- **Blood test and investigation reports** — bring originals or good-quality photocopies. For imaging (X-rays, CT, MRI), bring the **CD or films** along with the written report.\n- **Current medication list** — a written list of every medicine you take, including over-the-counter supplements and herbal products, with dosage and frequency.\n- **Vaccination records** (for paediatric visits).\n\n## Practical Items\n\n- **Cash or UPI-enabled phone** — for registration and consultation fees. Many government hospitals accept only cash at some counters.\n- **Small notebook and pen** — to write down the doctor's instructions, diagnosis, and follow-up date.\n- **Drinking water and a snack** — waiting times can be long, especially at government hospitals.\n- **A trusted companion** — having a family member or friend with you helps you remember instructions, assists with paperwork, and provides support.\n\n## For Specific Situations\n\n- **Fasting**: if your visit may involve a blood test or abdominal ultrasound, fast (no food or water except plain water) for at least 4–6 hours beforehand unless instructed otherwise.\n- **Children**: bring the child's immunisation record, any school health card, and a comfort item (toy, water, snack) to reduce anxiety.\n- **Elderly patients**: carry a list of known allergies, the contact number of the primary GP, and an emergency contact number.	Registration & Navigation	published	What to Bring to a Hospital Visit in India – Patient Checklist	Complete checklist of documents, records, and items to bring when visiting an Indian hospital for the first time.	2025-02-01 00:00:00+00	2026-07-06 10:14:59.954758+00	2026-07-06 10:14:59.954758+00	f	\N	\N
4	government-vs-private-hospitals	Government vs. Private Hospitals in India	Key differences between government and private hospitals in India — cost, quality, wait times, and how to choose.	## Overview\n\nIndia has a dual healthcare system: government (public) hospitals funded by central and state governments, and private hospitals run by trusts, corporate chains, or individuals. Both have strengths, and the right choice depends on your condition, financial situation, and location.\n\n## Government Hospitals\n\n**Cost**: Treatment at government hospitals is subsidised or free for below-poverty-line (BPL) patients. Others pay nominal registration and investigation fees — typically ₹10–₹200 for OPD visits and ₹100–₹1,000 for procedures.\n\n**Specialists**: Tertiary government hospitals (AIIMS, PGI Chandigarh, CMC Vellore, NIMHANS) have world-class specialists and handle extremely complex cases. They are often the best option for rare or difficult-to-treat conditions.\n\n**Wait times**: Queue for OPD registration often starts before the hospital opens. Wait times can stretch to several hours. Inpatient admissions may involve waiting lists for elective procedures.\n\n**Infrastructure**: Variable — top central government institutions have modern facilities; district and taluk hospitals may be older and less equipped.\n\n**Ayushman Bharat (PM-JAY)**: Eligible families (lowest 40% of the population) can access free treatment up to ₹5 lakh per year at empanelled government and private hospitals.\n\n## Private Hospitals\n\n**Cost**: Consultation fees range from ₹500 to ₹2,000+ per visit. Procedures, investigations, and room charges are substantially higher than government rates. Bills can rise quickly, especially in the ICU.\n\n**Speed**: Appointments are available the same day or next day. Shorter waiting times, air-conditioned waiting areas, and single-room options are common.\n\n**Insurance**: Most NABH-accredited private hospitals have cashless insurance desk arrangements with major insurers. Confirm empanelment before admission for a planned procedure.\n\n**Quality variation**: Quality varies enormously between a small nursing home and a large NABH-accredited chain. Look for NABH or JCI accreditation when choosing.\n\n## How to Choose\n\n| Factor | Government | Private |\n|--------|------------|---------|\n| Cost | Low | High |\n| Speed of access | Slow | Fast |\n| Technology | Variable (excellent at top institutions) | Generally good |\n| Insurance coverage | Ayushman Bharat / CGHS / ECHS | Most private insurers |\n| Best for | Rare/complex conditions, low budget | Routine speciality care, convenience |\n\nIf cost is the primary concern and you are not in an emergency, a government tertiary hospital is often the best value. If time, convenience, or privacy is the priority and you have insurance, a NABH-accredited private hospital may serve you better.	Patient Education	published	Government vs. Private Hospitals in India – How to Choose	Compare government and private hospitals in India on cost, quality, wait times, and insurance — and find out which is right for you.	2025-02-10 00:00:00+00	2026-07-06 10:14:59.958346+00	2026-07-06 10:14:59.958346+00	f	\N	\N
5	preparing-for-specialist-consultation	How to Prepare for a Specialist Consultation	Practical steps to get the most out of your specialist appointment — what to prepare, what to ask, and how to follow up.	## Before Your Appointment\n\n**Gather your records**: Collect all relevant investigation reports (blood tests, imaging, biopsy results), previous consultation notes, and discharge summaries. The more history you bring, the less time is wasted on repeat investigations.\n\n**Write down your symptom history**: Note when the symptoms started, how they have changed over time, what makes them better or worse, and any triggers you have noticed. A clear timeline saves time in the consultation.\n\n**List all current medications**: Write the name, dose, and frequency of every drug you take — including supplements, vitamins, and herbal medicines. This prevents harmful drug interactions.\n\n**List your questions**: Prepare three to five specific questions you want answered. Prioritise — put the most important first in case time runs short.\n\n**Understand your referral**: If your GP has referred you, read the referral letter (ask for a copy). It usually explains why you were referred and what the specialist should focus on.\n\n## During the Consultation\n\n- **Be concise but complete**: Describe your main complaint first, then supporting details. Avoid very long background stories unless the doctor asks.\n- **Do not withhold information**: Mention everything — including lifestyle habits, alcohol or tobacco use, and mental health concerns — that might be relevant.\n- **Clarify before you leave**: If the doctor uses medical terms you do not understand, ask them to explain in plain language. Ask about the diagnosis, the proposed treatment plan, and what to expect if you follow the plan.\n- **Note the next step**: Is a test required? A follow-up appointment? A referral to another specialist? Confirm the timeline.\n\n## Questions to Consider Asking\n\n1. What do you think is causing my symptoms?\n2. What investigations do you need, and why?\n3. What are my treatment options, and what are the pros and cons of each?\n4. How long before I see improvement, and what are the warning signs I should watch for?\n5. Who do I contact (and how) if my symptoms worsen before the next appointment?\n\n## After the Appointment\n\n- **Fill the prescription promptly** — do not delay starting medication unless you have specific concerns to resolve with the doctor first.\n- **Book follow-up tests or appointments** before leaving the hospital.\n- **Share the specialist's notes with your GP** — continuity of care depends on your primary care doctor knowing what the specialist found.	Patient Education	published	How to Prepare for a Specialist Consultation in India	Get the most from your specialist appointment — what records to bring, questions to ask, and how to follow up effectively.	2025-02-20 00:00:00+00	2026-07-06 10:14:59.961842+00	2026-07-06 10:14:59.961842+00	f	\N	\N
\.


--
-- TOC entry 3647 (class 0 OID 16452)
-- Dependencies: 224
-- Data for Name: hospital_departments; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.hospital_departments (id, hospital_id, department_id, created_at) FROM stdin;
1	1	1	2026-07-06 10:15:00.059267+00
2	1	2	2026-07-06 10:15:00.06598+00
3	1	3	2026-07-06 10:15:00.068259+00
4	1	4	2026-07-06 10:15:00.071139+00
5	1	5	2026-07-06 10:15:00.074398+00
6	1	6	2026-07-06 10:15:00.077113+00
7	1	7	2026-07-06 10:15:00.079809+00
8	1	8	2026-07-06 10:15:00.082218+00
9	2	1	2026-07-06 10:15:00.084819+00
10	2	3	2026-07-06 10:15:00.087245+00
11	2	4	2026-07-06 10:15:00.089542+00
12	2	5	2026-07-06 10:15:00.091876+00
13	2	6	2026-07-06 10:15:00.094911+00
14	2	7	2026-07-06 10:15:00.098139+00
15	3	1	2026-07-06 10:15:00.100698+00
16	3	2	2026-07-06 10:15:00.10336+00
17	3	3	2026-07-06 10:15:00.106473+00
18	3	4	2026-07-06 10:15:00.108748+00
19	3	5	2026-07-06 10:15:00.110912+00
20	3	6	2026-07-06 10:15:00.113337+00
21	3	7	2026-07-06 10:15:00.116316+00
22	3	8	2026-07-06 10:15:00.118825+00
23	4	1	2026-07-06 10:15:00.12121+00
24	4	4	2026-07-06 10:15:00.124241+00
25	4	5	2026-07-06 10:15:00.127329+00
26	4	6	2026-07-06 10:15:00.12965+00
27	4	7	2026-07-06 10:15:00.13229+00
28	4	8	2026-07-06 10:15:00.135058+00
29	5	1	2026-07-06 10:15:00.13825+00
30	5	2	2026-07-06 10:15:00.141039+00
31	5	3	2026-07-06 10:15:00.144448+00
32	5	4	2026-07-06 10:15:00.146878+00
33	5	5	2026-07-06 10:15:00.149942+00
34	5	8	2026-07-06 10:15:00.152498+00
35	6	1	2026-07-06 10:15:00.154827+00
36	6	3	2026-07-06 10:15:00.157093+00
37	6	5	2026-07-06 10:15:00.159944+00
38	6	6	2026-07-06 10:15:00.162614+00
39	6	7	2026-07-06 10:15:00.165178+00
40	6	8	2026-07-06 10:15:00.170177+00
41	7	1	2026-07-06 10:15:00.173662+00
42	7	3	2026-07-06 10:15:00.176117+00
43	7	4	2026-07-06 10:15:00.17906+00
44	7	5	2026-07-06 10:15:00.182293+00
45	7	6	2026-07-06 10:15:00.185352+00
46	7	7	2026-07-06 10:15:00.187816+00
47	8	1	2026-07-06 10:15:00.190218+00
48	8	2	2026-07-06 10:15:00.192695+00
49	8	3	2026-07-06 10:15:00.197979+00
50	8	5	2026-07-06 10:15:00.201472+00
51	8	6	2026-07-06 10:15:00.203823+00
52	8	7	2026-07-06 10:15:00.206242+00
53	8	8	2026-07-06 10:15:00.209472+00
54	9	2	2026-07-06 10:15:00.211928+00
55	9	5	2026-07-06 10:15:00.214407+00
56	9	8	2026-07-06 10:15:00.216751+00
\.


--
-- TOC entry 3651 (class 0 OID 16477)
-- Dependencies: 228
-- Data for Name: hospital_facilities; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.hospital_facilities (id, hospital_id, facility_id, created_at) FROM stdin;
1	1	1	2026-07-06 10:15:00.221175+00
2	1	2	2026-07-06 10:15:00.223973+00
3	1	3	2026-07-06 10:15:00.227009+00
4	1	4	2026-07-06 10:15:00.229583+00
5	1	5	2026-07-06 10:15:00.233468+00
6	1	6	2026-07-06 10:15:00.235806+00
7	1	7	2026-07-06 10:15:00.238478+00
8	2	1	2026-07-06 10:15:00.240712+00
9	2	2	2026-07-06 10:15:00.243835+00
10	2	3	2026-07-06 10:15:00.246463+00
11	2	4	2026-07-06 10:15:00.249042+00
12	2	5	2026-07-06 10:15:00.251262+00
13	2	6	2026-07-06 10:15:00.253928+00
14	3	1	2026-07-06 10:15:00.2581+00
15	3	2	2026-07-06 10:15:00.260671+00
16	3	3	2026-07-06 10:15:00.262924+00
17	3	4	2026-07-06 10:15:00.26568+00
18	3	5	2026-07-06 10:15:00.268722+00
19	3	6	2026-07-06 10:15:00.271545+00
20	3	7	2026-07-06 10:15:00.273969+00
21	4	1	2026-07-06 10:15:00.276528+00
22	4	2	2026-07-06 10:15:00.278675+00
23	4	3	2026-07-06 10:15:00.280925+00
24	4	4	2026-07-06 10:15:00.283131+00
25	4	5	2026-07-06 10:15:00.285815+00
26	4	6	2026-07-06 10:15:00.288044+00
27	5	1	2026-07-06 10:15:00.290082+00
28	5	2	2026-07-06 10:15:00.292277+00
29	5	3	2026-07-06 10:15:00.295021+00
30	5	4	2026-07-06 10:15:00.297251+00
31	5	5	2026-07-06 10:15:00.299445+00
32	5	7	2026-07-06 10:15:00.301603+00
33	6	1	2026-07-06 10:15:00.304227+00
34	6	2	2026-07-06 10:15:00.307601+00
35	6	3	2026-07-06 10:15:00.310047+00
36	6	4	2026-07-06 10:15:00.314458+00
37	6	5	2026-07-06 10:15:00.32081+00
38	6	6	2026-07-06 10:15:00.322987+00
39	7	1	2026-07-06 10:15:00.325177+00
40	7	2	2026-07-06 10:15:00.327334+00
41	7	3	2026-07-06 10:15:00.330137+00
42	7	4	2026-07-06 10:15:00.332387+00
43	7	5	2026-07-06 10:15:00.334769+00
44	7	7	2026-07-06 10:15:00.337001+00
45	8	1	2026-07-06 10:15:00.339645+00
46	8	2	2026-07-06 10:15:00.342239+00
47	8	3	2026-07-06 10:15:00.344876+00
48	8	4	2026-07-06 10:15:00.347652+00
49	8	5	2026-07-06 10:15:00.350807+00
50	8	6	2026-07-06 10:15:00.353031+00
51	8	7	2026-07-06 10:15:00.355477+00
52	9	3	2026-07-06 10:15:00.357613+00
53	9	4	2026-07-06 10:15:00.361036+00
54	9	5	2026-07-06 10:15:00.363487+00
55	9	2	2026-07-06 10:15:00.366079+00
\.


--
-- TOC entry 3643 (class 0 OID 16427)
-- Dependencies: 220
-- Data for Name: hospital_guides; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.hospital_guides (id, hospital_id, guide_id, created_at) FROM stdin;
1	1	1	2026-07-06 10:15:00.369827+00
2	1	2	2026-07-06 10:15:00.372954+00
3	1	3	2026-07-06 10:15:00.375264+00
4	1	4	2026-07-06 10:15:00.378121+00
5	1	5	2026-07-06 10:15:00.38041+00
6	2	1	2026-07-06 10:15:00.384812+00
7	2	2	2026-07-06 10:15:00.387149+00
8	2	3	2026-07-06 10:15:00.38953+00
9	2	4	2026-07-06 10:15:00.392519+00
10	2	5	2026-07-06 10:15:00.395193+00
11	3	1	2026-07-06 10:15:00.397381+00
12	3	2	2026-07-06 10:15:00.4016+00
13	3	3	2026-07-06 10:15:00.404595+00
14	3	4	2026-07-06 10:15:00.407646+00
15	3	5	2026-07-06 10:15:00.40998+00
16	4	1	2026-07-06 10:15:00.413149+00
17	4	2	2026-07-06 10:15:00.415836+00
18	4	3	2026-07-06 10:15:00.418629+00
19	4	4	2026-07-06 10:15:00.421171+00
20	4	5	2026-07-06 10:15:00.423563+00
21	5	1	2026-07-06 10:15:00.426244+00
22	5	2	2026-07-06 10:15:00.429117+00
23	5	3	2026-07-06 10:15:00.431494+00
24	5	4	2026-07-06 10:15:00.434258+00
25	5	5	2026-07-06 10:15:00.436523+00
26	6	1	2026-07-06 10:15:00.439255+00
27	6	2	2026-07-06 10:15:00.441786+00
28	6	3	2026-07-06 10:15:00.444031+00
29	6	4	2026-07-06 10:15:00.446564+00
30	6	5	2026-07-06 10:15:00.449685+00
31	7	1	2026-07-06 10:15:00.452094+00
32	7	2	2026-07-06 10:15:00.454635+00
33	7	3	2026-07-06 10:15:00.460748+00
34	7	4	2026-07-06 10:15:00.463765+00
35	7	5	2026-07-06 10:15:00.466117+00
36	8	1	2026-07-06 10:15:00.468395+00
37	8	2	2026-07-06 10:15:00.471416+00
38	8	3	2026-07-06 10:15:00.474277+00
39	8	4	2026-07-06 10:15:00.476447+00
40	8	5	2026-07-06 10:15:00.47887+00
41	9	1	2026-07-06 10:15:00.481302+00
42	9	2	2026-07-06 10:15:00.486132+00
43	9	3	2026-07-06 10:15:00.488169+00
44	9	4	2026-07-06 10:15:00.490614+00
45	9	5	2026-07-06 10:15:00.493173+00
\.


--
-- TOC entry 3669 (class 0 OID 16700)
-- Dependencies: 246
-- Data for Name: hospital_sources; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.hospital_sources (id, hospital_id, display_name, type, url_or_contact, active, created_at, updated_at) FROM stdin;
2	3	AIIMS Delhi Official Website	official-website	https://www.aiims.edu	t	2026-07-07 07:42:27.003423+00	2026-07-07 07:42:27.003423+00
\.


--
-- TOC entry 3639 (class 0 OID 16398)
-- Dependencies: 216
-- Data for Name: hospitals; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.hospitals (id, slug, name, hospital_type, city, state, country, address, phone, website, emergency_available, verified, last_verified_at, created_at, updated_at, source_id, evidence_note) FROM stdin;
2	fortis-hospital-bannerghatta	Fortis Hospital, Bannerghatta Road	Multi-speciality	Bangalore	Karnataka	India	#154/9, Opposite IIM-B, Bannerghatta Road, Bangalore - 560 076	+91-80-66214444	https://www.fortishealthcare.com/india/hospital/fortis-hospital-bannerghatta-road-bangalore	t	t	2025-02-10 00:00:00+00	2026-07-06 10:14:59.835965+00	2026-07-06 10:14:59.835965+00	\N	\N
4	manipal-hospitals-bangalore	Manipal Hospitals, Old Airport Road	Multi-speciality	Bangalore	Karnataka	India	98 HAL Airport Road, Kodihalli, Bangalore - 560 017	+91-80-25024444	https://www.manipalhospitals.com/bangalore	t	t	2025-03-01 00:00:00+00	2026-07-06 10:14:59.844467+00	2026-07-06 10:14:59.844467+00	\N	\N
5	medanta-the-medicity	Medanta – The Medicity	Multi-speciality	Gurugram	Haryana	India	CH Baktawar Singh Road, Sector 38, Gurugram - 122 001	+91-124-4141414	https://www.medanta.org	t	t	2025-02-20 00:00:00+00	2026-07-06 10:14:59.847844+00	2026-07-06 10:14:59.847844+00	\N	\N
6	max-super-speciality-saket	Max Super Speciality Hospital, Saket	Multi-speciality	New Delhi	Delhi	India	1 & 2 Press Enclave Road, Saket, New Delhi - 110 017	+91-11-26515050	https://www.maxhealthcare.in/hospitals/saket	t	t	2025-01-28 00:00:00+00	2026-07-06 10:14:59.852024+00	2026-07-06 10:14:59.852024+00	\N	\N
7	narayana-health-bangalore	Narayana Health (Narayana Hrudayalaya), Bangalore	Multi-speciality	Bangalore	Karnataka	India	258/A, Bommasandra Industrial Area, Anekal Taluk, Bangalore - 560 099	+91-80-71222222	https://www.narayanahealth.org/hospitals/bangalore	t	t	2025-03-10 00:00:00+00	2026-07-06 10:14:59.856499+00	2026-07-06 10:14:59.856499+00	\N	\N
8	kokilaben-hospital-mumbai	Kokilaben Dhirubhai Ambani Hospital	Multi-speciality	Mumbai	Maharashtra	India	Four Bungalows, Andheri West, Mumbai - 400 053	+91-22-30999999	https://www.kokilabenhospital.com	t	t	2025-02-05 00:00:00+00	2026-07-06 10:14:59.861494+00	2026-07-06 10:14:59.861494+00	\N	\N
9	tata-memorial-hospital-mumbai	Tata Memorial Hospital	Cancer Centre	Mumbai	Maharashtra	India	Dr. E. Borges Road, Parel, Mumbai - 400 012	+91-22-24177000	https://tmc.gov.in	f	t	2025-01-10 00:00:00+00	2026-07-06 10:14:59.873423+00	2026-07-06 10:14:59.873423+00	\N	\N
1	apollo-hospitals-chennai	Apollo Hospitals, Greams Road	Multi-speciality	Chennai	Tamil Nadu	India	21 Greams Lane, Off Greams Road, Chennai - 600 006	+91-44-28293333	https://www.apollohospitals.com/chennai	t	t	2025-01-15 00:00:00+00	2026-07-06 10:14:59.505789+00	2026-07-07 07:21:53.95+00	\N	\N
3	aiims-delhi	AIIMS (All India Institute of Medical Sciences), New Delhi	Government Teaching Hospital	New Delhi	Delhi	India	Sri Aurobindo Marg, Ansari Nagar, New Delhi - 110 029	+91-11-26588500	https://www.aiims.edu	t	t	2026-07-07 07:42:27+00	2026-07-06 10:14:59.840769+00	2026-07-07 07:42:27.498+00	2	Timings confirmed, no changes.
\.


--
-- TOC entry 3653 (class 0 OID 16487)
-- Dependencies: 230
-- Data for Name: medical_knowledge; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.medical_knowledge (id, slug, name, knowledge_type, summary, overview, purpose, preparation, how_it_is_performed, seo_title, seo_description, status, verified, last_verified_at, created_at, updated_at) FROM stdin;
1	complete-blood-count	Complete Blood Count (CBC)	LABORATORY_TEST	A routine blood test that measures the cells in your blood — red cells, white cells, and platelets — to screen for a wide range of conditions.	The Complete Blood Count (CBC), also called a Full Blood Count (FBC), is one of the most commonly ordered laboratory tests in medicine. It measures the number, size, and quality of the three major cell types in blood: red blood cells (which carry oxygen), white blood cells (which fight infection), and platelets (which help blood clot). Abnormalities in any of these can point to a wide range of conditions — from anaemia and infection to bleeding disorders and certain cancers. The test is routinely ordered as part of health check-ups, before surgery, and to monitor known medical conditions.	CBC is used to screen for anaemia (low red cells or haemoglobin), infection or inflammation (elevated white cells), bleeding disorders (low platelets), and bone marrow problems. It helps doctors diagnose conditions, monitor ongoing treatment (e.g. chemotherapy, treatment for anaemia), and assess overall health.	No special preparation is usually required for a routine CBC. Fasting is generally not necessary. However, if the CBC is being collected alongside other blood tests that require fasting (such as a lipid profile or fasting glucose), you will need to fast for 8–12 hours beforehand. Follow the instructions given by your doctor or the laboratory.	A healthcare professional cleans the inside of your elbow with an antiseptic wipe and draws a small amount of blood (usually 2–5 ml) from a vein using a needle and a collection tube. The sample is sent to the laboratory where an automated analyser counts and characterises the cells. Results are typically available within a few hours. The procedure takes less than five minutes and causes minimal discomfort — a brief sharp sensation when the needle is inserted.	Complete Blood Count (CBC) – What It Tests and What Results Mean	Learn what a Complete Blood Count (CBC) blood test measures, how to prepare, and what abnormal results may indicate.	published	t	2025-01-15 00:00:00+00	2026-07-06 10:14:59.966668+00	2026-07-06 10:14:59.966668+00
2	mri-brain	MRI Brain	IMAGING	A detailed imaging scan using magnetic fields and radio waves to produce high-resolution pictures of the brain and surrounding structures.	Magnetic Resonance Imaging (MRI) of the brain uses a powerful magnetic field and radio waves to generate detailed cross-sectional images of the brain, brainstem, and nearby structures (such as blood vessels and the pituitary gland). Unlike CT scans, MRI does not use ionising radiation, making it particularly valuable for repeated imaging. It provides superior soft-tissue contrast, allowing doctors to detect subtle abnormalities that CT may miss — including early stroke changes, demyelination (as in multiple sclerosis), tumours, and small areas of haemorrhage.	MRI brain is ordered to investigate stroke and TIA, headache (especially new, severe, or unusual), seizures, memory loss and dementia, multiple sclerosis, brain tumours, infections (encephalitis, abscess), hydrocephalus, and abnormalities of the pituitary gland. It is also used to plan neurosurgery and to follow up known conditions.	Remove all metal objects before the scan — jewellery, hairpins, piercings, hearing aids, and watches. Inform the radiographer if you have any metal implants (pacemaker, cochlear implant, certain heart valves, aneurysm clips, joint replacements, or metal fragments in the eye). Most orthopaedic implants are MRI-compatible, but the team needs to verify this. For contrast MRI, a contrast agent (gadolinium) is injected through a vein — inform the team if you have kidney disease or a history of contrast allergy. No fasting is required for non-contrast MRI.	You lie on a motorised table that slides into the MRI scanner — a large, cylindrical machine. The scan is loud (knocking and buzzing sounds from the magnetic field gradients) — you will be given earplugs or headphones. You must lie very still; movement blurs the images. The total scan time ranges from 20 to 45 minutes depending on the sequences ordered. For contrast MRI, an IV line is inserted and the contrast agent is injected partway through. The scanner is open at both ends, but if you are claustrophobic, inform the team in advance — an open MRI or mild sedation may be arranged.	MRI Brain – What It Is, How to Prepare, and What It Shows	Understand what an MRI brain scan shows, how to prepare, what to expect inside the scanner, and why contrast is sometimes used.	published	t	2025-01-20 00:00:00+00	2026-07-06 10:14:59.974475+00	2026-07-06 10:14:59.974475+00
3	electrocardiogram-ecg	Electrocardiogram (ECG / EKG)	DIAGNOSTIC_PROCEDURE	A quick, non-invasive test that records the electrical activity of the heart to detect rhythm problems, heart attacks, and other cardiac conditions.	An Electrocardiogram (ECG, also written EKG from the German Elektrokardiogramm) records the electrical signals generated by the heart with each beat. Ten small sticky electrodes placed on the chest, arms, and legs detect these signals, which are displayed as waves on a graph. The ECG is painless, takes about five minutes, and requires no special equipment beyond the machine and the electrodes. It is one of the most frequently performed cardiac investigations worldwide.	ECG is used to diagnose heart attack (myocardial infarction) and identify the affected area, detect arrhythmias (atrial fibrillation, ventricular tachycardia, heart block), assess the effects of heart medications, evaluate chest pain, palpitations, dizziness, or fainting, screen before surgery, and monitor a pacemaker's function.	No fasting or special preparation is needed. Wear comfortable, loose clothing that allows easy access to the chest, arms, and ankles. Avoid applying lotions or oils to the chest on the day of the test — these reduce electrode adhesion. Inform the technician about any medications you take, as some drugs can affect ECG interpretation.	You lie flat on a couch. The technician attaches ten self-adhesive electrode patches — six on the chest (across the sternum and left side) and one on each limb. Wires connect the electrodes to the ECG machine, which records the electrical activity over 10–20 seconds and prints a 12-lead ECG tracing. The procedure is entirely painless. The tracing is sent to a cardiologist or physician for interpretation. Results are often available within minutes at the same visit.	Electrocardiogram (ECG) – What It Is, Preparation & Results	Find out what an ECG (electrocardiogram) shows, how to prepare, what the procedure feels like, and what abnormal results may mean.	published	t	2025-02-01 00:00:00+00	2026-07-06 10:14:59.978598+00	2026-07-06 10:14:59.978598+00
4	blood-pressure-measurement	Blood Pressure Measurement	MEASUREMENT	A routine measurement of the force of blood against artery walls, used to detect hypertension and assess cardiovascular risk.	Blood pressure (BP) measurement records the force exerted by circulating blood on the walls of the arteries. It is expressed as two numbers: systolic pressure (the higher number, measured when the heart beats) over diastolic pressure (the lower number, measured between beats) — for example, 120/80 mmHg. Normal adult BP is typically below 120/80 mmHg. Consistently elevated readings (hypertension) increase the risk of heart attack, stroke, and kidney disease. BP measurement is one of the most important routine health checks.	BP measurement is used to screen for hypertension (high blood pressure) and hypotension (low blood pressure), monitor the effectiveness of antihypertensive medications, assess cardiovascular risk, detect white-coat hypertension (BP elevated only in clinical settings), evaluate patients presenting with dizziness, headache, chest pain, or shortness of breath, and as part of pre-operative assessment.	Sit quietly for at least 5 minutes before measurement. Avoid caffeine, exercise, and smoking for at least 30 minutes beforehand. Empty your bladder if it is full — a full bladder can raise BP. Sit with your back supported, feet flat on the floor, and the arm being measured at heart level. Do not talk during the reading. If you are taking a home BP reading, follow your doctor's instructions on timing (morning and evening, before or after medication).	A cuff is wrapped around the upper arm (or wrist for home monitors) and inflated until it briefly stops blood flow in the artery. The cuff is then slowly deflated while the device listens for or detects the sounds of blood flow returning (Korotkoff sounds for manual, oscillometric for digital devices). The reading takes 1–2 minutes. At least two readings, 1–2 minutes apart, are usually taken; the average is recorded. For ambulatory blood pressure monitoring (ABPM), a portable device is worn for 24 hours to capture readings throughout the day and night.	Blood Pressure Measurement – Normal Ranges, How It's Done	Understand how blood pressure is measured, what normal and high readings mean, and how to prepare for an accurate BP measurement.	published	t	2025-02-10 00:00:00+00	2026-07-06 10:14:59.981909+00	2026-07-06 10:14:59.981909+00
5	colonoscopy	Colonoscopy	DIAGNOSTIC_PROCEDURE	A procedure in which a flexible camera is used to examine the inner lining of the large bowel, used to detect polyps, cancer, and inflammatory conditions.	Colonoscopy is an endoscopic procedure that allows a gastroenterologist or colorectal surgeon to directly examine the entire lining of the colon (large intestine) and rectum using a thin, flexible, lighted tube with a camera (colonoscope). Images are displayed on a monitor in real time. It is the gold standard investigation for colorectal cancer screening and diagnosis, and allows the doctor to take biopsies or remove polyps (polypectomy) during the same procedure.	Colonoscopy is performed for colorectal cancer screening (recommended from age 45, or earlier with a family history), investigation of rectal bleeding or blood in stool, evaluation of a change in bowel habits, diagnosis of inflammatory bowel disease (Crohn's disease, ulcerative colitis), follow-up after polyp removal, investigation of unexplained iron-deficiency anaemia, and assessment of abdominal pain with suspected bowel cause.	The bowel must be completely empty for the camera to see clearly. You will be given a bowel preparation kit (usually a laxative solution to drink the day before) and specific dietary instructions — typically a low-fibre diet for 1–3 days before the procedure and clear liquids only from the day before. Follow the instructions exactly; incomplete preparation may mean the procedure needs to be repeated. Inform your doctor about all medications you take, especially blood thinners (warfarin, aspirin, clopidogrel) and diabetes medication — dose adjustments may be needed.	You will be asked to change into a hospital gown and lie on your left side. An IV line is inserted for sedation (usually a light sedative such as midazolam with or without an analgesic). The colonoscope is gently inserted into the rectum and guided through the entire colon. Air or carbon dioxide is used to inflate the bowel for a clear view. The examination takes 20–40 minutes. You will feel some pressure or mild cramping but should not feel significant pain under sedation. After the procedure you will rest in recovery for 30–60 minutes while the sedation wears off. You must arrange for someone to take you home — do not drive on the day of the procedure.	Colonoscopy – What It Is, Bowel Prep, and What to Expect	Find out what colonoscopy is used for, how to prepare (bowel prep), what happens during the procedure, and recovery after colonoscopy.	published	t	2025-02-20 00:00:00+00	2026-07-06 10:14:59.98591+00	2026-07-06 10:14:59.98591+00
\.


--
-- TOC entry 3655 (class 0 OID 16502)
-- Dependencies: 232
-- Data for Name: medical_knowledge_departments; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.medical_knowledge_departments (id, medical_knowledge_id, department_id, created_at) FROM stdin;
1	1	5	2026-07-06 10:15:00.510869+00
2	1	7	2026-07-06 10:15:00.517373+00
3	1	2	2026-07-06 10:15:00.52012+00
4	2	3	2026-07-06 10:15:00.523148+00
5	2	7	2026-07-06 10:15:00.525501+00
6	3	1	2026-07-06 10:15:00.527948+00
7	3	7	2026-07-06 10:15:00.53129+00
8	3	5	2026-07-06 10:15:00.535682+00
9	4	1	2026-07-06 10:15:00.53872+00
10	4	5	2026-07-06 10:15:00.541291+00
11	5	8	2026-07-06 10:15:00.543566+00
12	5	2	2026-07-06 10:15:00.54795+00
\.


--
-- TOC entry 3657 (class 0 OID 16512)
-- Dependencies: 234
-- Data for Name: medical_knowledge_guides; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.medical_knowledge_guides (id, medical_knowledge_id, guide_id, created_at) FROM stdin;
1	1	5	2026-07-06 10:15:00.552616+00
2	1	3	2026-07-06 10:15:00.555856+00
3	2	5	2026-07-06 10:15:00.558506+00
4	3	5	2026-07-06 10:15:00.5623+00
5	4	5	2026-07-06 10:15:00.568246+00
6	4	3	2026-07-06 10:15:00.571912+00
7	5	5	2026-07-06 10:15:00.574224+00
8	5	3	2026-07-06 10:15:00.576879+00
\.


--
-- TOC entry 3665 (class 0 OID 16568)
-- Dependencies: 242
-- Data for Name: opd_schedule_slots; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.opd_schedule_slots (id, opd_schedule_id, day_of_week, start_time, end_time, created_at, updated_at) FROM stdin;
1	1	1	09:00	13:00	2026-07-06 10:15:01.006466+00	2026-07-06 10:15:01.006466+00
2	1	2	09:00	13:00	2026-07-06 10:15:01.006466+00	2026-07-06 10:15:01.006466+00
3	1	3	09:00	13:00	2026-07-06 10:15:01.006466+00	2026-07-06 10:15:01.006466+00
4	1	4	09:00	13:00	2026-07-06 10:15:01.006466+00	2026-07-06 10:15:01.006466+00
5	1	5	09:00	13:00	2026-07-06 10:15:01.006466+00	2026-07-06 10:15:01.006466+00
6	1	6	09:00	12:00	2026-07-06 10:15:01.006466+00	2026-07-06 10:15:01.006466+00
7	2	1	10:00	13:00	2026-07-06 10:15:01.015666+00	2026-07-06 10:15:01.015666+00
8	2	3	10:00	13:00	2026-07-06 10:15:01.015666+00	2026-07-06 10:15:01.015666+00
9	2	5	10:00	12:30	2026-07-06 10:15:01.015666+00	2026-07-06 10:15:01.015666+00
10	3	1	09:00	13:00	2026-07-06 10:15:01.025301+00	2026-07-06 10:15:01.025301+00
11	3	2	09:00	13:00	2026-07-06 10:15:01.025301+00	2026-07-06 10:15:01.025301+00
12	3	3	09:00	13:00	2026-07-06 10:15:01.025301+00	2026-07-06 10:15:01.025301+00
13	3	4	09:00	13:00	2026-07-06 10:15:01.025301+00	2026-07-06 10:15:01.025301+00
14	3	5	09:00	13:00	2026-07-06 10:15:01.025301+00	2026-07-06 10:15:01.025301+00
15	4	1	09:00	13:00	2026-07-06 10:15:01.032745+00	2026-07-06 10:15:01.032745+00
16	4	2	09:00	13:00	2026-07-06 10:15:01.032745+00	2026-07-06 10:15:01.032745+00
17	4	3	09:00	13:00	2026-07-06 10:15:01.032745+00	2026-07-06 10:15:01.032745+00
18	4	4	09:00	13:00	2026-07-06 10:15:01.032745+00	2026-07-06 10:15:01.032745+00
19	4	5	09:00	13:00	2026-07-06 10:15:01.032745+00	2026-07-06 10:15:01.032745+00
20	4	6	09:00	11:00	2026-07-06 10:15:01.032745+00	2026-07-06 10:15:01.032745+00
21	5	2	09:00	12:00	2026-07-06 10:15:01.039156+00	2026-07-06 10:15:01.039156+00
22	5	4	09:00	12:00	2026-07-06 10:15:01.039156+00	2026-07-06 10:15:01.039156+00
23	5	6	09:00	11:30	2026-07-06 10:15:01.039156+00	2026-07-06 10:15:01.039156+00
24	6	1	09:00	13:00	2026-07-06 10:15:01.047075+00	2026-07-06 10:15:01.047075+00
25	6	2	09:00	13:00	2026-07-06 10:15:01.047075+00	2026-07-06 10:15:01.047075+00
26	6	3	09:00	13:00	2026-07-06 10:15:01.047075+00	2026-07-06 10:15:01.047075+00
27	6	4	09:00	13:00	2026-07-06 10:15:01.047075+00	2026-07-06 10:15:01.047075+00
28	6	5	09:00	13:00	2026-07-06 10:15:01.047075+00	2026-07-06 10:15:01.047075+00
29	7	1	08:30	13:00	2026-07-06 10:15:01.053852+00	2026-07-06 10:15:01.053852+00
30	7	2	08:30	13:00	2026-07-06 10:15:01.053852+00	2026-07-06 10:15:01.053852+00
31	7	3	08:30	13:00	2026-07-06 10:15:01.053852+00	2026-07-06 10:15:01.053852+00
32	7	4	08:30	13:00	2026-07-06 10:15:01.053852+00	2026-07-06 10:15:01.053852+00
33	7	5	08:30	13:00	2026-07-06 10:15:01.053852+00	2026-07-06 10:15:01.053852+00
34	8	1	09:00	17:00	2026-07-06 10:15:01.062443+00	2026-07-06 10:15:01.062443+00
35	8	2	09:00	17:00	2026-07-06 10:15:01.062443+00	2026-07-06 10:15:01.062443+00
36	8	3	09:00	17:00	2026-07-06 10:15:01.062443+00	2026-07-06 10:15:01.062443+00
37	8	4	09:00	17:00	2026-07-06 10:15:01.062443+00	2026-07-06 10:15:01.062443+00
38	8	5	09:00	17:00	2026-07-06 10:15:01.062443+00	2026-07-06 10:15:01.062443+00
39	8	6	09:00	13:00	2026-07-06 10:15:01.062443+00	2026-07-06 10:15:01.062443+00
40	9	1	10:00	14:00	2026-07-06 10:15:01.072647+00	2026-07-06 10:15:01.072647+00
41	9	3	10:00	14:00	2026-07-06 10:15:01.072647+00	2026-07-06 10:15:01.072647+00
42	9	5	10:00	13:00	2026-07-06 10:15:01.072647+00	2026-07-06 10:15:01.072647+00
43	10	1	09:00	14:00	2026-07-06 10:15:01.083372+00	2026-07-06 10:15:01.083372+00
44	10	2	09:00	14:00	2026-07-06 10:15:01.083372+00	2026-07-06 10:15:01.083372+00
45	10	3	09:00	14:00	2026-07-06 10:15:01.083372+00	2026-07-06 10:15:01.083372+00
46	10	4	09:00	14:00	2026-07-06 10:15:01.083372+00	2026-07-06 10:15:01.083372+00
47	10	5	09:00	14:00	2026-07-06 10:15:01.083372+00	2026-07-06 10:15:01.083372+00
48	10	6	09:00	12:00	2026-07-06 10:15:01.083372+00	2026-07-06 10:15:01.083372+00
49	11	1	09:00	13:00	2026-07-06 10:15:01.097216+00	2026-07-06 10:15:01.097216+00
50	11	2	09:00	13:00	2026-07-06 10:15:01.097216+00	2026-07-06 10:15:01.097216+00
51	11	3	09:00	13:00	2026-07-06 10:15:01.097216+00	2026-07-06 10:15:01.097216+00
52	11	4	09:00	13:00	2026-07-06 10:15:01.097216+00	2026-07-06 10:15:01.097216+00
53	11	5	09:00	13:00	2026-07-06 10:15:01.097216+00	2026-07-06 10:15:01.097216+00
54	11	6	09:00	11:30	2026-07-06 10:15:01.097216+00	2026-07-06 10:15:01.097216+00
55	12	1	09:30	13:00	2026-07-06 10:15:01.104723+00	2026-07-06 10:15:01.104723+00
56	12	2	09:30	13:00	2026-07-06 10:15:01.104723+00	2026-07-06 10:15:01.104723+00
57	12	3	09:30	13:00	2026-07-06 10:15:01.104723+00	2026-07-06 10:15:01.104723+00
58	12	4	09:30	13:00	2026-07-06 10:15:01.104723+00	2026-07-06 10:15:01.104723+00
59	12	5	09:30	13:00	2026-07-06 10:15:01.104723+00	2026-07-06 10:15:01.104723+00
60	13	1	08:30	13:00	2026-07-06 10:15:01.115152+00	2026-07-06 10:15:01.115152+00
61	13	2	08:30	13:00	2026-07-06 10:15:01.115152+00	2026-07-06 10:15:01.115152+00
62	13	3	08:30	13:00	2026-07-06 10:15:01.115152+00	2026-07-06 10:15:01.115152+00
63	13	4	08:30	13:00	2026-07-06 10:15:01.115152+00	2026-07-06 10:15:01.115152+00
64	13	5	08:30	13:00	2026-07-06 10:15:01.115152+00	2026-07-06 10:15:01.115152+00
65	13	6	08:30	11:00	2026-07-06 10:15:01.115152+00	2026-07-06 10:15:01.115152+00
66	14	1	08:00	14:00	2026-07-06 10:15:01.122942+00	2026-07-06 10:15:01.122942+00
67	14	2	08:00	14:00	2026-07-06 10:15:01.122942+00	2026-07-06 10:15:01.122942+00
68	14	3	08:00	14:00	2026-07-06 10:15:01.122942+00	2026-07-06 10:15:01.122942+00
69	14	4	08:00	14:00	2026-07-06 10:15:01.122942+00	2026-07-06 10:15:01.122942+00
70	14	5	08:00	14:00	2026-07-06 10:15:01.122942+00	2026-07-06 10:15:01.122942+00
\.


--
-- TOC entry 3663 (class 0 OID 16551)
-- Dependencies: 240
-- Data for Name: opd_schedules; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.opd_schedules (id, slug, hospital_id, department_id, doctor_affiliation_id, title, registration_required, online_registration_available, notes, status, verified, last_verified_at, seo_title, seo_description, created_at, updated_at, source_id, evidence_note) FROM stdin;
1	opd-apollo-chennai-cardiology	1	1	\N	Cardiology OPD – Apollo Hospitals Chennai	t	t	Online appointment booking available via Apollo 24|7 app and website.	published	t	2025-01-15 00:00:00+00	\N	\N	2026-07-06 10:15:00.998499+00	2026-07-06 10:15:00.998499+00	\N	\N
2	opd-apollo-chennai-dr-priya-mehta	1	1	1	Dr. Priya Mehta – Interventional Cardiology OPD	t	t	Dr. Mehta sees patients by appointment only. Slots fill 2–3 weeks in advance — book early.	published	t	2025-01-15 00:00:00+00	\N	\N	2026-07-06 10:15:01.010123+00	2026-07-06 10:15:01.010123+00	\N	\N
3	opd-apollo-chennai-oncology	1	2	\N	Oncology OPD – Apollo Hospitals Chennai	t	t	New cancer patients should bring all previous biopsy reports, imaging, and referral letters.	published	t	2025-01-15 00:00:00+00	\N	\N	2026-07-06 10:15:01.019102+00	2026-07-06 10:15:01.019102+00	\N	\N
4	opd-fortis-bannerghatta-cardiology	2	1	\N	Cardiology OPD – Fortis Hospital, Bannerghatta Road	t	t	Pre-registration on the Fortis website reduces waiting time at the desk.	published	t	2025-01-15 00:00:00+00	\N	\N	2026-07-06 10:15:01.028725+00	2026-07-06 10:15:01.028725+00	\N	\N
5	opd-fortis-bannerghatta-dr-rajesh-kumar	2	1	3	Dr. Rajesh Kumar – Cardiology OPD (Echocardiography Clinic)	t	f	In-person registration required at the department counter. Arrive by 8:45 AM.	published	t	2025-01-15 00:00:00+00	\N	\N	2026-07-06 10:15:01.035455+00	2026-07-06 10:15:01.035455+00	\N	\N
6	opd-aiims-delhi-general-medicine	3	5	\N	General Medicine OPD – AIIMS, New Delhi	t	t	Tokens are issued from 8 AM. Online registration via the AIIMS OPD portal (aiimsnewdelhi.org) is strongly recommended to avoid long queues.	published	t	2025-01-15 00:00:00+00	\N	\N	2026-07-06 10:15:01.042226+00	2026-07-06 10:15:01.042226+00	\N	\N
7	opd-aiims-delhi-oncology	3	2	\N	Oncology OPD – AIIMS, New Delhi	t	t	Cancer patients referred from other states should carry a referral letter from a government hospital or a specialist. Bring complete medical records.	published	t	2025-01-15 00:00:00+00	\N	\N	2026-07-06 10:15:01.049752+00	2026-07-06 10:15:01.049752+00	\N	\N
8	opd-medanta-cardiology	5	1	\N	Cardiology OPD – Medanta, The Medicity	t	t	Medanta offers 24-hour OPD services for certain specialities including cardiology.	published	t	2025-01-15 00:00:00+00	\N	\N	2026-07-06 10:15:01.057984+00	2026-07-06 10:15:01.057984+00	\N	\N
9	opd-medanta-dr-arjun-kapoor	5	1	5	Dr. Arjun Kapoor – Complex Coronary & Structural Heart OPD	t	t	Appointments with Dr. Kapoor are typically 3–4 weeks in advance. Emergency consultations can be arranged through the department head's office.	published	t	2025-01-15 00:00:00+00	\N	\N	2026-07-06 10:15:01.067191+00	2026-07-06 10:15:01.067191+00	\N	\N
10	opd-max-saket-general-medicine	6	5	\N	General Medicine OPD – Max Super Speciality Hospital, Saket	t	t	Walk-in patients accepted before 12 noon. After 12 noon, appointment required.	published	t	2025-01-15 00:00:00+00	\N	\N	2026-07-06 10:15:01.076207+00	2026-07-06 10:15:01.076207+00	\N	\N
11	opd-manipal-bangalore-orthopaedics	4	4	\N	Orthopaedics OPD – Manipal Hospitals, Old Airport Road	t	t	Bring X-rays or previous imaging on CD/film. Physiotherapy referrals are handled within the department.	published	t	2025-01-15 00:00:00+00	\N	\N	2026-07-06 10:15:01.093076+00	2026-07-06 10:15:01.093076+00	\N	\N
12	opd-kokilaben-gastroenterology	8	8	\N	Gastroenterology OPD – Kokilaben Dhirubhai Ambani Hospital	t	t	Patients requiring colonoscopy must discuss bowel preparation instructions with the team on the day they register.	published	t	2025-01-15 00:00:00+00	\N	\N	2026-07-06 10:15:01.100667+00	2026-07-06 10:15:01.100667+00	\N	\N
13	opd-narayana-cardiology	7	1	\N	Cardiology OPD – Narayana Health, Bangalore	t	f	Register at the main OPD counter (Ground Floor). The Cardiology OPD operates a token system — arrive early to secure a token.	published	t	2025-01-15 00:00:00+00	\N	\N	2026-07-06 10:15:01.107193+00	2026-07-06 10:15:01.107193+00	\N	\N
14	opd-tata-memorial-oncology	9	2	\N	Oncology OPD – Tata Memorial Hospital	t	t	New patient registration: arrive at 7:30 AM with all documents. Referred patients from other hospitals or states should carry a referral letter. Bring all biopsy, imaging, and prior treatment records. The OPD can be extremely crowded — plan for a full-day visit.	published	t	2025-01-15 00:00:00+00	\N	\N	2026-07-06 10:15:01.11938+00	2026-07-06 10:15:01.11938+00	\N	\N
\.


--
-- TOC entry 3667 (class 0 OID 16579)
-- Dependencies: 244
-- Data for Name: registration_guidance; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.registration_guidance (id, hospital_id, opd_schedule_id, registration_timing, counter_location, walk_in_allowed, online_registration_available, online_portal_url, documents_required, first_visit_instructions, follow_up_visit_instructions, patient_tips, status, verified, last_verified_at, created_at, updated_at, source_id, evidence_note) FROM stdin;
1	1	\N	OPD registration is open Monday–Saturday, 7:00 AM – 8:00 PM. Emergency registration is available 24 hours.	Main OPD Registration counter on the Ground Floor, near the main entrance (Greams Lane side). Follow the blue 'Registration' floor markers from the entrance.	t	t	https://www.apollohospitals.com/book-appointment	Government-issued photo ID (Aadhaar / PAN / Passport / Voter ID), previous medical records or reports (if any), health insurance card (for cashless claims), referral letter from GP (if applicable)	Walk to the Main OPD Registration counter on the Ground Floor. Present your ID to create your patient file and receive a unique Apollo Patient ID (UHID) card. Pay the registration fee at the billing counter and proceed to the department listed on your token. If you have booked online, go directly to the billing counter with your booking confirmation number.	Carry your Apollo UHID card and the previous doctor's prescription with your next appointment date. Proceed directly to the relevant department reception to collect a token. Follow-up patients are usually called before new registrations during the same session.	Arrive 30 minutes before your appointment. Parking is available in the basement — use the Greams Road entrance for vehicles. The Apollo 24|7 app allows online booking, report viewing, and teleconsultations — download it before your visit to save time at the registration desk.	published	t	2025-01-15 00:00:00+00	2026-07-06 10:15:01.127377+00	2026-07-06 10:15:01.127377+00	\N	\N
2	2	\N	OPD: Monday–Saturday, 8:00 AM – 6:00 PM. Emergency: 24 hours, 7 days a week.	OPD Registration and Billing desk, Ground Floor, main lobby — immediately to the right of the main entrance.	t	t	https://www.fortishealthcare.com/book-appointment	Government-issued photo ID, previous investigation reports and imaging (bring original films or CD), health insurance card and pre-authorisation if using cashless insurance	Enter through the main lobby and proceed to the OPD Registration desk on your right. Collect your Fortis Health Card (UHID) and the department token. Pay at the billing counter and go to the department. If you have a Fortis pre-registration confirmation, show it at the billing counter — skip the registration queue.	Show your Fortis Health Card at the department desk. No re-registration is needed for follow-ups within 30 days of the last visit to the same department. Carry your previous prescription and any new investigation reports.	The hospital is busy on Monday mornings — mid-week mornings are generally quieter. Paid parking is available in the basement and adjacent lot. Consider calling the hospital helpline (+91-80-66214444) the day before your visit to confirm the doctor's schedule.	published	t	2025-01-15 00:00:00+00	2026-07-06 10:15:01.132103+00	2026-07-06 10:15:01.132103+00	\N	\N
3	3	\N	New OPD registrations: Monday–Friday, 8:00 AM – 12:00 noon. Saturday: 8:00 AM – 11:00 AM. Follow-up registrations: same timings. Emergency: 24 hours.	OPD block, Ground Floor. New patient counter is at the far end of the main OPD hall — follow the signage from the main gate. Separate follow-up counters are available for registered patients.	t	t	https://www.aiimsnewdelhi.org/opd-registration	Aadhaar card or any government photo ID (mandatory for new registration), referral letter from a government hospital or private GP (strongly recommended for specialty OPD), all previous medical records and investigation reports. Ayushman Bharat / PM-JAY card if applicable.	Arrive before 7:30 AM for popular specialities (Cardiology, Neurology, Oncology) — tokens are distributed from 8:00 AM and run out quickly. Present your ID at the new patient counter, pay the nominal OPD fee (₹10–50), and receive a numbered token. Proceed to the relevant department clinic and wait for your token number to be called. Clinics typically run until 1:00 PM.	Bring your AIIMS OPD booklet (a small brown booklet given at first registration — do not lose it). Present it at the follow-up counter without waiting in the new patient queue. Arrive by 9:00 AM — follow-up tokens also have a daily limit.	AIIMS OPD is one of the busiest in the world — plan for a full-day visit. Bring food and water. The online registration portal (aiimsnewdelhi.org) allows advance booking for some departments — use it to secure a slot before arriving. Metro station 'AIIMS' (Yellow Line) is directly opposite the hospital, making it the most convenient mode of transport.	published	t	2025-01-15 00:00:00+00	2026-07-06 10:15:01.136947+00	2026-07-06 10:15:01.136947+00	\N	\N
4	4	\N	OPD: Monday–Saturday, 8:00 AM – 6:00 PM. Emergency: 24 hours.	Reception and Registration counters are on the Ground Floor of the main building, immediately past the main entrance on Old Airport Road.	t	t	https://www.manipalhospitals.com/book-appointment	Government-issued photo ID, previous medical records and investigation reports, health insurance card (for insurance patients — bring pre-authorisation for planned procedures)	Register at the Ground Floor reception. You will receive a unique Manipal Health ID (MHID) card — keep this for all future visits. Pay the registration and consultation fees at the adjacent billing counter. Proceed to the department where you will be given a waiting number.	Present your MHID card at the department reception. Follow-up consultations within 15 days of the last visit may have a reduced consultation fee — confirm with the billing desk.	Ample parking is available in the basement and multi-level car park. The hospital is well-served by auto-rickshaws from Halasuru and Indiranagar metro stations. For post-operative follow-ups, visit the specific surgical department — do not go to the general OPD.	published	t	2025-01-15 00:00:00+00	2026-07-06 10:15:01.141081+00	2026-07-06 10:15:01.141081+00	\N	\N
5	5	\N	OPD registration: 24 hours, 7 days a week (Medanta operates extended OPD hours for key specialities). Emergency: 24 hours.	International Patient Services and OPD Registration: Main Lobby, Ground Floor. Multiple registration desks are operational from 7:00 AM to 9:00 PM.	t	t	https://www.medanta.org/book-appointment	Government-issued photo ID, referral letter if coming for a second opinion, all previous investigation reports and imaging on CD, health insurance card and pre-authorisation letter (for TPA/insurance patients)	Enter via the main lobby and proceed to the OPD Registration desk. A Patient Relations Executive will assist you with registration, department allocation, and billing. After registration, proceed to the designated OPD floor as indicated on your registration slip.	Use the dedicated follow-up registration desk (separate queue from new patients). Present your Medanta patient card and your last prescription. Bring new investigation reports for the doctor to review.	Medanta is a large hospital — allow extra time to navigate between departments. Patient transport (wheelchairs and transport carts) is available inside the premises on request. The Medanta app allows appointment booking, report downloads, and teleconsultations.	published	t	2025-01-15 00:00:00+00	2026-07-06 10:15:01.144537+00	2026-07-06 10:15:01.144537+00	\N	\N
6	6	\N	OPD: Monday–Saturday, 8:00 AM – 7:00 PM. Sunday OPD (limited specialities): 9:00 AM – 1:00 PM. Emergency: 24 hours.	Main OPD Registration and Billing counter, Ground Floor, near the main entrance (Press Enclave Road side).	t	t	https://www.maxhealthcare.in/book-appointment	Government-issued photo ID, all previous medical reports, health insurance card (Max has a dedicated insurance desk for cashless processing)	Walk-in patients: proceed to the OPD Registration counter on the Ground Floor. After registration, pay at the billing counter and proceed to the department. Online appointment holders: go directly to billing with your confirmation number. Max has separate queues for new registrations and appointment holders.	Carry your Max UHID card and previous prescription. Go directly to the department reception for your follow-up token. You do not need to queue at the main registration desk for follow-up visits.	The Saket campus can be congested during peak hours (9–11 AM weekdays). Consider arriving before 9 AM. Parking is available in the hospital campus. The Max app (Max My Health) supports appointment booking and report access.	published	t	2025-01-15 00:00:00+00	2026-07-06 10:15:01.148313+00	2026-07-06 10:15:01.148313+00	\N	\N
7	7	\N	OPD: Monday–Saturday, 8:30 AM – 1:00 PM (primary session) and 4:00 PM – 6:00 PM (evening session for some departments). Emergency: 24 hours.	OPD Registration counter, Ground Floor, near the main entrance (Bommasandra Industrial Area). Look for the 'OPD Registration' signage from the hospital gate.	t	f	\N	Government-issued photo ID, Ayushman Bharat / NH Aarogyasri card (if eligible), previous medical records and reports, referral letter from GP	Arrive at the OPD Registration counter. Token distribution begins at 8:30 AM — arrive early for high-demand specialities (Cardiology, Paediatric Cardiac Surgery). Pay the registration fee (nominal at this institution) and proceed to the designated department.	Bring your NH patient number and previous prescription. Proceed to the follow-up counter (separate from the new registration queue).	Narayana Health is known for affordable cardiac care — it sees very high patient volumes. Plan for a long wait, especially for Cardiology. The hospital is accessible by auto-rickshaw from Anekal and Bommasandra. Ayushman Bharat-eligible patients should bring their PM-JAY card and a copy of their Aadhaar.	published	t	2025-01-15 00:00:00+00	2026-07-06 10:15:01.15275+00	2026-07-06 10:15:01.15275+00	\N	\N
8	8	\N	OPD: Monday–Saturday, 8:00 AM – 7:00 PM. Emergency: 24 hours.	OPD Registration desks, Ground Floor, Main Lobby (Four Bungalows entrance). Multiple desks for different specialities are labelled clearly.	t	t	https://www.kokilabenhospital.com/appointments	Government-issued photo ID, health insurance card and pre-authorisation (for cashless claims — Kokilaben is empanelled with most major insurers), previous investigation reports	Walk-in: go to the Main OPD Registration desk in the Ground Floor lobby. You will receive a patient file number (Kokilaben UHID) and billing slip. For online appointment holders: go directly to the billing desk for that department.	Carry your Kokilaben UHID card and the prescription from your last visit. Use the dedicated follow-up queue at the department reception — no need to visit the main registration desk.	Valet parking is available at the main entrance. The hospital is accessible by auto-rickshaw and taxi from Andheri West metro station. For insurance-covered procedures, visit the insurance desk on the First Floor before seeing the doctor to ensure pre-authorisation is in place.	published	t	2025-01-15 00:00:00+00	2026-07-06 10:15:01.157179+00	2026-07-06 10:15:01.157179+00	\N	\N
9	9	\N	OPD: Monday–Friday, 8:00 AM – 1:00 PM. Saturday: 8:00 AM – 12:00 noon. Emergency: 24 hours (cancer-related emergencies).	New patient registration is at the General OPD Building, Ground Floor (separate building from the main hospital block). Approach from the Dr. E. Borges Road entrance and follow the 'New Patient Registration' signs.	t	t	https://tmc.gov.in/index.php/opd-registration	Government-issued photo ID (mandatory), histopathology (biopsy) report confirming cancer diagnosis (required for new cancer patients), all imaging reports and CDs, referral letter from treating oncologist or government hospital (strongly recommended), Ayushman Bharat / PM-JAY card if eligible (Tata Memorial is an empanelled hospital)	Arrive at 7:30 AM — token distribution starts early and demand is extremely high. The registration fee is nominal (₹10–20). After registration, you will be allocated a clinic within the oncology department. Patient navigation assistants (volunteers in orange uniforms) are available to help — do not hesitate to ask. Plan for a full day — investigations and consultations may be spread across two days for new patients.	Bring your TMH patient file number and all reports from your last visit and any investigations done since then. Proceed to the follow-up registration window with your documents. Follow-up patients are given priority at designated counters.	Accommodation is extremely scarce near Tata Memorial during high-demand periods — if travelling from outside Mumbai, book accommodation in advance (Dharavi or Parel areas are closest). The hospital runs a Patient Welfare Fund for financially distressed patients — ask at the Social Work Department (near the main reception) for assistance. Parel railway station (Central Line) is the closest rail connection.	published	t	2025-01-15 00:00:00+00	2026-07-06 10:15:01.161187+00	2026-07-06 10:15:01.161187+00	\N	\N
\.


--
-- TOC entry 3692 (class 0 OID 0)
-- Dependencies: 221
-- Name: departments_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.departments_id_seq', 16, true);


--
-- TOC entry 3693 (class 0 OID 0)
-- Dependencies: 237
-- Name: doctor_affiliations_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.doctor_affiliations_id_seq', 66, true);


--
-- TOC entry 3694 (class 0 OID 0)
-- Dependencies: 235
-- Name: doctors_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.doctors_id_seq', 36, true);


--
-- TOC entry 3695 (class 0 OID 0)
-- Dependencies: 225
-- Name: facilities_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.facilities_id_seq', 14, true);


--
-- TOC entry 3696 (class 0 OID 0)
-- Dependencies: 217
-- Name: guides_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.guides_id_seq', 10, true);


--
-- TOC entry 3697 (class 0 OID 0)
-- Dependencies: 223
-- Name: hospital_departments_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.hospital_departments_id_seq', 112, true);


--
-- TOC entry 3698 (class 0 OID 0)
-- Dependencies: 227
-- Name: hospital_facilities_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.hospital_facilities_id_seq', 110, true);


--
-- TOC entry 3699 (class 0 OID 0)
-- Dependencies: 219
-- Name: hospital_guides_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.hospital_guides_id_seq', 90, true);


--
-- TOC entry 3700 (class 0 OID 0)
-- Dependencies: 245
-- Name: hospital_sources_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.hospital_sources_id_seq', 2, true);


--
-- TOC entry 3701 (class 0 OID 0)
-- Dependencies: 215
-- Name: hospitals_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.hospitals_id_seq', 18, true);


--
-- TOC entry 3702 (class 0 OID 0)
-- Dependencies: 231
-- Name: medical_knowledge_departments_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.medical_knowledge_departments_id_seq', 24, true);


--
-- TOC entry 3703 (class 0 OID 0)
-- Dependencies: 233
-- Name: medical_knowledge_guides_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.medical_knowledge_guides_id_seq', 16, true);


--
-- TOC entry 3704 (class 0 OID 0)
-- Dependencies: 229
-- Name: medical_knowledge_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.medical_knowledge_id_seq', 10, true);


--
-- TOC entry 3705 (class 0 OID 0)
-- Dependencies: 241
-- Name: opd_schedule_slots_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.opd_schedule_slots_id_seq', 70, true);


--
-- TOC entry 3706 (class 0 OID 0)
-- Dependencies: 239
-- Name: opd_schedules_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.opd_schedules_id_seq', 28, true);


--
-- TOC entry 3707 (class 0 OID 0)
-- Dependencies: 243
-- Name: registration_guidance_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.registration_guidance_id_seq', 9, true);


--
-- TOC entry 3422 (class 2606 OID 16448)
-- Name: departments departments_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.departments
    ADD CONSTRAINT departments_pkey PRIMARY KEY (id);


--
-- TOC entry 3424 (class 2606 OID 16450)
-- Name: departments departments_slug_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.departments
    ADD CONSTRAINT departments_slug_unique UNIQUE (slug);


--
-- TOC entry 3454 (class 2606 OID 16549)
-- Name: doctor_affiliations doctor_affiliations_doctor_id_hospital_id_department_id_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.doctor_affiliations
    ADD CONSTRAINT doctor_affiliations_doctor_id_hospital_id_department_id_unique UNIQUE (doctor_id, hospital_id, department_id);


--
-- TOC entry 3456 (class 2606 OID 16547)
-- Name: doctor_affiliations doctor_affiliations_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.doctor_affiliations
    ADD CONSTRAINT doctor_affiliations_pkey PRIMARY KEY (id);


--
-- TOC entry 3450 (class 2606 OID 16533)
-- Name: doctors doctors_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.doctors
    ADD CONSTRAINT doctors_pkey PRIMARY KEY (id);


--
-- TOC entry 3452 (class 2606 OID 16535)
-- Name: doctors doctors_slug_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.doctors
    ADD CONSTRAINT doctors_slug_unique UNIQUE (slug);


--
-- TOC entry 3430 (class 2606 OID 16473)
-- Name: facilities facilities_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.facilities
    ADD CONSTRAINT facilities_pkey PRIMARY KEY (id);


--
-- TOC entry 3432 (class 2606 OID 16475)
-- Name: facilities facilities_slug_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.facilities
    ADD CONSTRAINT facilities_slug_unique UNIQUE (slug);


--
-- TOC entry 3414 (class 2606 OID 16423)
-- Name: guides guides_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.guides
    ADD CONSTRAINT guides_pkey PRIMARY KEY (id);


--
-- TOC entry 3416 (class 2606 OID 16425)
-- Name: guides guides_slug_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.guides
    ADD CONSTRAINT guides_slug_unique UNIQUE (slug);


--
-- TOC entry 3426 (class 2606 OID 16460)
-- Name: hospital_departments hospital_departments_hospital_id_department_id_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.hospital_departments
    ADD CONSTRAINT hospital_departments_hospital_id_department_id_unique UNIQUE (hospital_id, department_id);


--
-- TOC entry 3428 (class 2606 OID 16458)
-- Name: hospital_departments hospital_departments_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.hospital_departments
    ADD CONSTRAINT hospital_departments_pkey PRIMARY KEY (id);


--
-- TOC entry 3434 (class 2606 OID 16485)
-- Name: hospital_facilities hospital_facilities_hospital_id_facility_id_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.hospital_facilities
    ADD CONSTRAINT hospital_facilities_hospital_id_facility_id_unique UNIQUE (hospital_id, facility_id);


--
-- TOC entry 3436 (class 2606 OID 16483)
-- Name: hospital_facilities hospital_facilities_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.hospital_facilities
    ADD CONSTRAINT hospital_facilities_pkey PRIMARY KEY (id);


--
-- TOC entry 3418 (class 2606 OID 16435)
-- Name: hospital_guides hospital_guides_hospital_id_guide_id_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.hospital_guides
    ADD CONSTRAINT hospital_guides_hospital_id_guide_id_unique UNIQUE (hospital_id, guide_id);


--
-- TOC entry 3420 (class 2606 OID 16433)
-- Name: hospital_guides hospital_guides_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.hospital_guides
    ADD CONSTRAINT hospital_guides_pkey PRIMARY KEY (id);


--
-- TOC entry 3466 (class 2606 OID 16710)
-- Name: hospital_sources hospital_sources_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.hospital_sources
    ADD CONSTRAINT hospital_sources_pkey PRIMARY KEY (id);


--
-- TOC entry 3410 (class 2606 OID 16409)
-- Name: hospitals hospitals_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.hospitals
    ADD CONSTRAINT hospitals_pkey PRIMARY KEY (id);


--
-- TOC entry 3412 (class 2606 OID 16411)
-- Name: hospitals hospitals_slug_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.hospitals
    ADD CONSTRAINT hospitals_slug_unique UNIQUE (slug);


--
-- TOC entry 3442 (class 2606 OID 16510)
-- Name: medical_knowledge_departments medical_knowledge_departments_medical_knowledge_id_department_i; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.medical_knowledge_departments
    ADD CONSTRAINT medical_knowledge_departments_medical_knowledge_id_department_i UNIQUE (medical_knowledge_id, department_id);


--
-- TOC entry 3444 (class 2606 OID 16508)
-- Name: medical_knowledge_departments medical_knowledge_departments_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.medical_knowledge_departments
    ADD CONSTRAINT medical_knowledge_departments_pkey PRIMARY KEY (id);


--
-- TOC entry 3446 (class 2606 OID 16520)
-- Name: medical_knowledge_guides medical_knowledge_guides_medical_knowledge_id_guide_id_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.medical_knowledge_guides
    ADD CONSTRAINT medical_knowledge_guides_medical_knowledge_id_guide_id_unique UNIQUE (medical_knowledge_id, guide_id);


--
-- TOC entry 3448 (class 2606 OID 16518)
-- Name: medical_knowledge_guides medical_knowledge_guides_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.medical_knowledge_guides
    ADD CONSTRAINT medical_knowledge_guides_pkey PRIMARY KEY (id);


--
-- TOC entry 3438 (class 2606 OID 16498)
-- Name: medical_knowledge medical_knowledge_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.medical_knowledge
    ADD CONSTRAINT medical_knowledge_pkey PRIMARY KEY (id);


--
-- TOC entry 3440 (class 2606 OID 16500)
-- Name: medical_knowledge medical_knowledge_slug_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.medical_knowledge
    ADD CONSTRAINT medical_knowledge_slug_unique UNIQUE (slug);


--
-- TOC entry 3462 (class 2606 OID 16577)
-- Name: opd_schedule_slots opd_schedule_slots_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.opd_schedule_slots
    ADD CONSTRAINT opd_schedule_slots_pkey PRIMARY KEY (id);


--
-- TOC entry 3458 (class 2606 OID 16564)
-- Name: opd_schedules opd_schedules_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.opd_schedules
    ADD CONSTRAINT opd_schedules_pkey PRIMARY KEY (id);


--
-- TOC entry 3460 (class 2606 OID 16566)
-- Name: opd_schedules opd_schedules_slug_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.opd_schedules
    ADD CONSTRAINT opd_schedules_slug_unique UNIQUE (slug);


--
-- TOC entry 3464 (class 2606 OID 16592)
-- Name: registration_guidance registration_guidance_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.registration_guidance
    ADD CONSTRAINT registration_guidance_pkey PRIMARY KEY (id);


--
-- TOC entry 3471 (class 2606 OID 16721)
-- Name: departments departments_source_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.departments
    ADD CONSTRAINT departments_source_id_fkey FOREIGN KEY (source_id) REFERENCES public.hospital_sources(id) ON DELETE RESTRICT;


--
-- TOC entry 3482 (class 2606 OID 16653)
-- Name: doctor_affiliations doctor_affiliations_department_id_departments_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.doctor_affiliations
    ADD CONSTRAINT doctor_affiliations_department_id_departments_id_fk FOREIGN KEY (department_id) REFERENCES public.departments(id) ON DELETE SET NULL;


--
-- TOC entry 3483 (class 2606 OID 16643)
-- Name: doctor_affiliations doctor_affiliations_doctor_id_doctors_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.doctor_affiliations
    ADD CONSTRAINT doctor_affiliations_doctor_id_doctors_id_fk FOREIGN KEY (doctor_id) REFERENCES public.doctors(id) ON DELETE CASCADE;


--
-- TOC entry 3484 (class 2606 OID 16648)
-- Name: doctor_affiliations doctor_affiliations_hospital_id_hospitals_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.doctor_affiliations
    ADD CONSTRAINT doctor_affiliations_hospital_id_hospitals_id_fk FOREIGN KEY (hospital_id) REFERENCES public.hospitals(id) ON DELETE CASCADE;


--
-- TOC entry 3485 (class 2606 OID 16741)
-- Name: doctor_affiliations doctor_affiliations_source_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.doctor_affiliations
    ADD CONSTRAINT doctor_affiliations_source_id_fkey FOREIGN KEY (source_id) REFERENCES public.hospital_sources(id) ON DELETE RESTRICT;


--
-- TOC entry 3481 (class 2606 OID 16736)
-- Name: doctors doctors_source_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.doctors
    ADD CONSTRAINT doctors_source_id_fkey FOREIGN KEY (source_id) REFERENCES public.hospital_sources(id) ON DELETE RESTRICT;


--
-- TOC entry 3474 (class 2606 OID 16726)
-- Name: facilities facilities_source_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.facilities
    ADD CONSTRAINT facilities_source_id_fkey FOREIGN KEY (source_id) REFERENCES public.hospital_sources(id) ON DELETE RESTRICT;


--
-- TOC entry 3468 (class 2606 OID 16731)
-- Name: guides guides_source_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.guides
    ADD CONSTRAINT guides_source_id_fkey FOREIGN KEY (source_id) REFERENCES public.hospital_sources(id) ON DELETE RESTRICT;


--
-- TOC entry 3472 (class 2606 OID 16608)
-- Name: hospital_departments hospital_departments_department_id_departments_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.hospital_departments
    ADD CONSTRAINT hospital_departments_department_id_departments_id_fk FOREIGN KEY (department_id) REFERENCES public.departments(id) ON DELETE CASCADE;


--
-- TOC entry 3473 (class 2606 OID 16603)
-- Name: hospital_departments hospital_departments_hospital_id_hospitals_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.hospital_departments
    ADD CONSTRAINT hospital_departments_hospital_id_hospitals_id_fk FOREIGN KEY (hospital_id) REFERENCES public.hospitals(id) ON DELETE CASCADE;


--
-- TOC entry 3475 (class 2606 OID 16618)
-- Name: hospital_facilities hospital_facilities_facility_id_facilities_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.hospital_facilities
    ADD CONSTRAINT hospital_facilities_facility_id_facilities_id_fk FOREIGN KEY (facility_id) REFERENCES public.facilities(id) ON DELETE CASCADE;


--
-- TOC entry 3476 (class 2606 OID 16613)
-- Name: hospital_facilities hospital_facilities_hospital_id_hospitals_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.hospital_facilities
    ADD CONSTRAINT hospital_facilities_hospital_id_hospitals_id_fk FOREIGN KEY (hospital_id) REFERENCES public.hospitals(id) ON DELETE CASCADE;


--
-- TOC entry 3469 (class 2606 OID 16598)
-- Name: hospital_guides hospital_guides_guide_id_guides_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.hospital_guides
    ADD CONSTRAINT hospital_guides_guide_id_guides_id_fk FOREIGN KEY (guide_id) REFERENCES public.guides(id) ON DELETE CASCADE;


--
-- TOC entry 3470 (class 2606 OID 16593)
-- Name: hospital_guides hospital_guides_hospital_id_hospitals_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.hospital_guides
    ADD CONSTRAINT hospital_guides_hospital_id_hospitals_id_fk FOREIGN KEY (hospital_id) REFERENCES public.hospitals(id) ON DELETE CASCADE;


--
-- TOC entry 3494 (class 2606 OID 16711)
-- Name: hospital_sources hospital_sources_hospital_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.hospital_sources
    ADD CONSTRAINT hospital_sources_hospital_id_fkey FOREIGN KEY (hospital_id) REFERENCES public.hospitals(id) ON DELETE CASCADE;


--
-- TOC entry 3467 (class 2606 OID 16716)
-- Name: hospitals hospitals_source_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.hospitals
    ADD CONSTRAINT hospitals_source_id_fkey FOREIGN KEY (source_id) REFERENCES public.hospital_sources(id) ON DELETE RESTRICT;


--
-- TOC entry 3477 (class 2606 OID 16628)
-- Name: medical_knowledge_departments medical_knowledge_departments_department_id_departments_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.medical_knowledge_departments
    ADD CONSTRAINT medical_knowledge_departments_department_id_departments_id_fk FOREIGN KEY (department_id) REFERENCES public.departments(id) ON DELETE CASCADE;


--
-- TOC entry 3478 (class 2606 OID 16623)
-- Name: medical_knowledge_departments medical_knowledge_departments_medical_knowledge_id_medical_know; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.medical_knowledge_departments
    ADD CONSTRAINT medical_knowledge_departments_medical_knowledge_id_medical_know FOREIGN KEY (medical_knowledge_id) REFERENCES public.medical_knowledge(id) ON DELETE CASCADE;


--
-- TOC entry 3479 (class 2606 OID 16638)
-- Name: medical_knowledge_guides medical_knowledge_guides_guide_id_guides_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.medical_knowledge_guides
    ADD CONSTRAINT medical_knowledge_guides_guide_id_guides_id_fk FOREIGN KEY (guide_id) REFERENCES public.guides(id) ON DELETE CASCADE;


--
-- TOC entry 3480 (class 2606 OID 16633)
-- Name: medical_knowledge_guides medical_knowledge_guides_medical_knowledge_id_medical_knowledge; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.medical_knowledge_guides
    ADD CONSTRAINT medical_knowledge_guides_medical_knowledge_id_medical_knowledge FOREIGN KEY (medical_knowledge_id) REFERENCES public.medical_knowledge(id) ON DELETE CASCADE;


--
-- TOC entry 3490 (class 2606 OID 16673)
-- Name: opd_schedule_slots opd_schedule_slots_opd_schedule_id_opd_schedules_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.opd_schedule_slots
    ADD CONSTRAINT opd_schedule_slots_opd_schedule_id_opd_schedules_id_fk FOREIGN KEY (opd_schedule_id) REFERENCES public.opd_schedules(id) ON DELETE CASCADE;


--
-- TOC entry 3486 (class 2606 OID 16663)
-- Name: opd_schedules opd_schedules_department_id_departments_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.opd_schedules
    ADD CONSTRAINT opd_schedules_department_id_departments_id_fk FOREIGN KEY (department_id) REFERENCES public.departments(id) ON DELETE SET NULL;


--
-- TOC entry 3487 (class 2606 OID 16668)
-- Name: opd_schedules opd_schedules_doctor_affiliation_id_doctor_affiliations_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.opd_schedules
    ADD CONSTRAINT opd_schedules_doctor_affiliation_id_doctor_affiliations_id_fk FOREIGN KEY (doctor_affiliation_id) REFERENCES public.doctor_affiliations(id) ON DELETE CASCADE;


--
-- TOC entry 3488 (class 2606 OID 16658)
-- Name: opd_schedules opd_schedules_hospital_id_hospitals_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.opd_schedules
    ADD CONSTRAINT opd_schedules_hospital_id_hospitals_id_fk FOREIGN KEY (hospital_id) REFERENCES public.hospitals(id) ON DELETE CASCADE;


--
-- TOC entry 3489 (class 2606 OID 16746)
-- Name: opd_schedules opd_schedules_source_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.opd_schedules
    ADD CONSTRAINT opd_schedules_source_id_fkey FOREIGN KEY (source_id) REFERENCES public.hospital_sources(id) ON DELETE RESTRICT;


--
-- TOC entry 3491 (class 2606 OID 16678)
-- Name: registration_guidance registration_guidance_hospital_id_hospitals_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.registration_guidance
    ADD CONSTRAINT registration_guidance_hospital_id_hospitals_id_fk FOREIGN KEY (hospital_id) REFERENCES public.hospitals(id) ON DELETE CASCADE;


--
-- TOC entry 3492 (class 2606 OID 16683)
-- Name: registration_guidance registration_guidance_opd_schedule_id_opd_schedules_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.registration_guidance
    ADD CONSTRAINT registration_guidance_opd_schedule_id_opd_schedules_id_fk FOREIGN KEY (opd_schedule_id) REFERENCES public.opd_schedules(id) ON DELETE CASCADE;


--
-- TOC entry 3493 (class 2606 OID 16751)
-- Name: registration_guidance registration_guidance_source_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.registration_guidance
    ADD CONSTRAINT registration_guidance_source_id_fkey FOREIGN KEY (source_id) REFERENCES public.hospital_sources(id) ON DELETE RESTRICT;


-- Completed on 2026-07-08 02:58:27 UTC

--
-- PostgreSQL database dump complete
--

\unrestrict C8lP2GGXQTchK0scRu9nowAZYTwxdt50OHFPr3Yc1JGEOiwkVqsA5ETnbx2FAo4

