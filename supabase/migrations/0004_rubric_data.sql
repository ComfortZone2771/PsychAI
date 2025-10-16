-- Migration for Rubric Data
-- This migration populates the rubric tables with initial data

-- Insert Competencies
INSERT INTO public.competencies (name, description) VALUES
('Strategic Capability', 'The ability to think and plan strategically, considering long-term goals and organizational vision.'),
('Programme & Project Management', 'The ability to effectively manage projects and programmes, ensuring delivery on time, budget and quality.'),
('Change Management', 'The ability to lead and manage organizational change, helping individuals and teams adapt to new ways of working.'),
('Financial Management', 'The ability to understand and manage financial resources effectively, making sound financial decisions.'),
('People Management', 'The ability to lead, motivate and develop teams, creating a positive and productive work environment.')
ON CONFLICT DO NOTHING;

-- Insert Indicators for Strategic Capability
INSERT INTO public.indicators (competency_id, name, low_performance_descriptor, high_performance_descriptor, sort_order)
SELECT id, 'Vision & Strategy', 
       'Limited ability to think beyond immediate tasks. Focuses on short-term goals without considering long-term implications.',
       'Demonstrates exceptional ability to develop and communicate a compelling vision. Consistently aligns actions with long-term strategic goals.',
       1
FROM public.competencies WHERE name = 'Strategic Capability'
ON CONFLICT DO NOTHING;

INSERT INTO public.indicators (competency_id, name, low_performance_descriptor, high_performance_descriptor, sort_order)
SELECT id, 'Environmental Awareness', 
       'Shows little interest in or awareness of the external environment. Misses important trends and developments.',
       'Maintains a deep understanding of the external environment. Proactively identifies and responds to trends and opportunities.',
       2
FROM public.competencies WHERE name = 'Strategic Capability'
ON CONFLICT DO NOTHING;

INSERT INTO public.indicators (competency_id, name, low_performance_descriptor, high_performance_descriptor, sort_order)
SELECT id, 'Innovation & Creativity', 
       'Relies on conventional approaches. Rarely suggests new ideas or improvements.',
       'Consistently generates innovative solutions. Encourages creativity and experimentation in the team.',
       3
FROM public.competencies WHERE name = 'Strategic Capability'
ON CONFLICT DO NOTHING;

-- Insert Indicators for Programme & Project Management
INSERT INTO public.indicators (competency_id, name, low_performance_descriptor, high_performance_descriptor, sort_order)
SELECT id, 'Project Planning', 
       'Struggles to develop clear project plans. Often misses key dependencies and milestones.',
       'Develops comprehensive project plans with clear timelines, milestones and resource allocation. Anticipates and plans for risks.',
       1
FROM public.competencies WHERE name = 'Programme & Project Management'
ON CONFLICT DO NOTHING;

INSERT INTO public.indicators (competency_id, name, low_performance_descriptor, high_performance_descriptor, sort_order)
SELECT id, 'Execution & Delivery', 
       'Has difficulty executing projects effectively. Misses deadlines and exceeds budgets.',
       'Consistently delivers projects on time, within budget and to required quality standards. Manages resources effectively.',
       2
FROM public.competencies WHERE name = 'Programme & Project Management'
ON CONFLICT DO NOTHING;

INSERT INTO public.indicators (competency_id, name, low_performance_descriptor, high_performance_descriptor, sort_order)
SELECT id, 'Stakeholder Management', 
       'Struggles to engage and manage stakeholders effectively. Communication is often unclear or infrequent.',
       'Builds strong relationships with all stakeholders. Communicates clearly and manages expectations effectively.',
       3
FROM public.competencies WHERE name = 'Programme & Project Management'
ON CONFLICT DO NOTHING;

-- Insert Indicators for Change Management
INSERT INTO public.indicators (competency_id, name, low_performance_descriptor, high_performance_descriptor, sort_order)
SELECT id, 'Change Leadership', 
       'Resists change and struggles to adapt to new situations. Slow to embrace new ways of working.',
       'Leads change initiatives effectively. Inspires and motivates others to embrace change and new opportunities.',
       1
FROM public.competencies WHERE name = 'Change Management'
ON CONFLICT DO NOTHING;

INSERT INTO public.indicators (competency_id, name, low_performance_descriptor, high_performance_descriptor, sort_order)
SELECT id, 'Communication During Change', 
       'Communicates change poorly, leading to confusion and resistance. Fails to address concerns effectively.',
       'Communicates change clearly and consistently. Addresses concerns proactively and builds buy-in for change initiatives.',
       2
FROM public.competencies WHERE name = 'Change Management'
ON CONFLICT DO NOTHING;

INSERT INTO public.indicators (competency_id, name, low_performance_descriptor, high_performance_descriptor, sort_order)
SELECT id, 'Sustainability of Change', 
       'Changes are not sustained long-term. Reverts to old ways of working after initial implementation.',
       'Ensures changes are embedded and sustained long-term. Establishes mechanisms to support ongoing improvement.',
       3
FROM public.competencies WHERE name = 'Change Management'
ON CONFLICT DO NOTHING;

-- Insert Indicators for Financial Management
INSERT INTO public.indicators (competency_id, name, low_performance_descriptor, high_performance_descriptor, sort_order)
SELECT id, 'Financial Acumen', 
       'Lacks understanding of financial concepts and their application to decision-making. Struggles with budget management.',
       'Demonstrates strong financial acumen. Makes informed decisions based on financial analysis and understanding of business impact.',
       1
FROM public.competencies WHERE name = 'Financial Management'
ON CONFLICT DO NOTHING;

INSERT INTO public.indicators (competency_id, name, low_performance_descriptor, high_performance_descriptor, sort_order)
SELECT id, 'Budget Management', 
       'Struggles to manage budgets effectively. Frequently exceeds allocated resources or fails to utilize them fully.',
       'Manages budgets effectively, ensuring optimal allocation and utilization of resources. Identifies opportunities for cost savings.',
       2
FROM public.competencies WHERE name = 'Financial Management'
ON CONFLICT DO NOTHING;

INSERT INTO public.indicators (competency_id, name, low_performance_descriptor, high_performance_descriptor, sort_order)
SELECT id, 'Return on Investment', 
       'Makes decisions without considering financial impact or return on investment. Fails to measure or track financial outcomes.',
       'Consistently considers financial impact and return on investment in decision-making. Tracks and measures financial outcomes effectively.',
       3
FROM public.competencies WHERE name = 'Financial Management'
ON CONFLICT DO NOTHING;

-- Insert Indicators for People Management
INSERT INTO public.indicators (competency_id, name, low_performance_descriptor, high_performance_descriptor, sort_order)
SELECT id, 'Team Leadership', 
       'Struggles to lead and motivate teams. Fails to create a positive and productive work environment.',
       'Leads and motivates teams effectively. Creates a positive and productive work environment that supports high performance.',
       1
FROM public.competencies WHERE name = 'People Management'
ON CONFLICT DO NOTHING;

INSERT INTO public.indicators (competency_id, name, low_performance_descriptor, high_performance_descriptor, sort_order)
SELECT id, 'Talent Development', 
       'Provides limited development opportunities for team members. Fails to identify and address skill gaps.',
       'Invests in the development of team members. Identifies and addresses skill gaps, providing opportunities for growth.',
       2
FROM public.competencies WHERE name = 'People Management'
ON CONFLICT DO NOTHING;

INSERT INTO public.indicators (competency_id, name, low_performance_descriptor, high_performance_descriptor, sort_order)
SELECT id, 'Performance Management', 
       'Fails to set clear expectations or provide regular feedback. Struggles to address performance issues effectively.',
       'Sets clear expectations and provides regular, constructive feedback. Addresses performance issues promptly and effectively.',
       3
FROM public.competencies WHERE name = 'People Management'
ON CONFLICT DO NOTHING;

-- Insert CPP Level Definitions
INSERT INTO public.cpp_level_definitions (level_number, level_name, general_description_paragraph, work_environment_characteristics, typical_time_horizon) VALUES
(1, 'Operational', 'Focuses on immediate tasks and activities. Responds to current situations rather than planning ahead.', 'Structured, predictable environment with clear instructions and procedures.', 'Short-term (days to weeks)'),
(2, 'Diagnostic', 'Analyzes situations and problems to understand root causes. Begins to see connections between activities.', 'Environment with some ambiguity and changing priorities.', 'Medium-term (weeks to months)'),
(3, 'Tactical Strategy', 'Develops tactical plans to achieve objectives. Considers multiple options and their implications.', 'Complex environment requiring coordination across functions or teams.', 'Medium to long-term (months to years)'),
(4, 'Parallel Processing', 'Manages multiple complex activities simultaneously. Sees the big picture and how elements interconnect.', 'Highly complex, dynamic environment with competing demands.', 'Long-term (years)'),
(5, 'Pure Strategy', 'Thinks strategically about the future of the organization. Anticipates and prepares for future challenges and opportunities.', 'Highly uncertain environment requiring innovation and adaptation.', 'Very long-term (years to decades)')
ON CONFLICT DO NOTHING;

-- Insert OPP Leadership Style Definitions
INSERT INTO public.opp_leadership_style_definitions (style_name, general_description, core_focus, potential_strengths_summary, potential_challenges_summary) VALUES
('Delegative', 'Empowers others to take ownership and make decisions. Provides support and guidance when needed.', 'Enabling others to lead and take responsibility', 'Develops team capability and empowerment. Encourages innovation and initiative.', 'May struggle with accountability and control. Can be perceived as disengaged.'),
('Consultative', 'Seeks input and feedback from others before making decisions. Values collaboration and consensus.', 'Building agreement and buy-in', 'Creates inclusive environment and shared ownership. Reduces resistance to change.', 'Can be slow to make decisions. May struggle in crisis situations.'),
('Negotiative', 'Works to find mutually beneficial solutions. Balances competing interests and priorities.', 'Finding win-win solutions', 'Builds strong relationships and partnerships. Resolves conflicts effectively.', 'May avoid difficult decisions. Can be perceived as indecisive.'),
('Directive', 'Provides clear direction and expectations. Makes decisions quickly and confidently.', 'Ensuring clarity and action', 'Achieves quick results and maintains control. Effective in crisis situations.', 'May stifle creativity and initiative. Can be perceived as autocratic.'),
('Participative', 'Involves others in decision-making and problem-solving. Values teamwork and collaboration.', 'Engaging others in solutions', 'Builds commitment and engagement. Leverages collective expertise and knowledge.', 'Can be time-consuming. May struggle with individual accountability.'),
('None Identified', 'No clear leadership style preference identified.', 'Further assessment needed', 'N/A', 'N/A')
ON CONFLICT DO NOTHING;